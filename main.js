'use strict';
const { app, BrowserWindow, ipcMain, Menu } = require('electron');
const { autoUpdater } = require('electron-updater');
const fs = require('node:fs/promises');
const { readFileSync } = require('node:fs');
const yaml = require('js-yaml');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const pkg = require('./package.json');

const launcherPath = path.join(__dirname, 'launcher.html');
let launcher = null, game = null, checking = false, downloading = false;
let updateState = { phase: 'idle', message: 'Verificando atualizações…', version: null, progress: 0, notes: null };
function readFeed() {
  try {
    const config = app.isPackaged
      ? yaml.load(readFileSync(path.join(process.resourcesPath, 'app-update.yml'), 'utf8'))
      : pkg.build.publish[0];
    if (config.provider === 'github' && config.owner && config.repo &&
        pkg.repository.url === 'https://github.com/' + config.owner + '/' + config.repo + '.git') return config;
  } catch {}
  return null;
}
const feed = readFeed();

function broadcast(patch) {
  updateState = { ...updateState, ...patch };
  if (launcher && !launcher.isDestroyed()) launcher.webContents.send('genesis:update-state', updateState);
}
function localWindow(file, options) {
  const win = new BrowserWindow({
    ...options, show: false, backgroundColor: '#080b15', autoHideMenuBar: true,
    icon: path.join(__dirname, 'assets', 'icon.png'),
    webPreferences: {
      contextIsolation: true, nodeIntegration: false, sandbox: true,
      webSecurity: true,
      ...(file === 'launcher.html' ? { preload: path.join(__dirname, 'preload.js') } : {})
    }
  });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', event => event.preventDefault());
  win.once('ready-to-show', () => { if (!win.isDestroyed()) win.show(); });
  win.loadFile(path.join(__dirname, file)).catch(() => { if (!win.isDestroyed()) win.close(); });
  return win;
}
function createLauncher() {
  launcher = localWindow('launcher.html', { width: 930, height: 650, minWidth: 760, minHeight: 560, title: 'GENESIS · Launcher' });
  launcher.on('closed', () => {
    launcher = null;
    if (game && !game.isDestroyed()) game.close();
  });
}
function play() {
  if (game && !game.isDestroyed()) { game.focus(); return; }
  game = localWindow('index.html', { width: 1280, height: 800, minWidth: 760, minHeight: 540, title: 'GENESIS · ' + app.getVersion() });
  game.once('ready-to-show', () => { if (launcher && !launcher.isDestroyed()) launcher.hide(); });
  game.on('closed', () => {
    game = null;
    if (launcher && !launcher.isDestroyed()) { launcher.show(); launcher.focus(); }
  });
}
function validateSender(event) {
  if (!launcher || launcher.isDestroyed() || event.sender !== launcher.webContents ||
      event.senderFrame?.url !== pathToFileURL(launcherPath).href) {
    throw new Error('IPC não autorizado');
  }
}
function register(name, fn) {
  ipcMain.handle('genesis:' + name, async event => { validateSender(event); return fn(); });
}

autoUpdater.autoDownload = false;
autoUpdater.autoInstallOnAppQuit = false;
autoUpdater.disableWebInstaller = true;
autoUpdater.disableDifferentialDownload = feed?.private === true;
autoUpdater.allowPrerelease = false;
autoUpdater.logger = null;
autoUpdater.on('checking-for-update', () => broadcast({ phase:'checking', message:'Consultando o GitHub…', progress:0,version:null,notes:null }));
autoUpdater.on('update-available', info => {
  const notes = typeof info.releaseNotes === 'string' ? info.releaseNotes : Array.isArray(info.releaseNotes) ? info.releaseNotes.map(item => item.note || '').filter(Boolean).join('\n\n') : null;
  broadcast({ phase:'available', message:'Nova versão disponível.', version:info.version, progress:0, notes:notes?.slice(0,12000) || null });
});
autoUpdater.on('update-not-available', () => broadcast({ phase:'current', message:'Você está na versão mais recente.', version:null, progress:0, notes:null }));
autoUpdater.on('download-progress', info => broadcast({ phase:'downloading', message:'Baixando atualização…', progress:Math.max(0, Math.min(100, info.percent || 0)) }));
autoUpdater.on('update-downloaded', info => broadcast({ phase:'downloaded', message:'Download concluído. Instale para reiniciar o GENESIS.', version:info.version, progress:100 }));
function reportError() {
  broadcast({ phase:'error', message:'Não foi possível acessar ou baixar a release. Confira a internet, as permissões e os arquivos da release.',progress:0 });
}
autoUpdater.on('error', reportError);
async function check() {
  if (checking || downloading || ['available','downloaded'].includes(updateState.phase)) return updateState;
  if (!app.isPackaged) {
    broadcast({phase:'dev',message:'Modo desenvolvimento. O updater funciona na versão instalada.',version:null,progress:0});
    return updateState;
  }
  if (!feed) {
    broadcast({phase:'error',message:'Configuração de atualização ausente ou inválida. Reinstale o GENESIS.'});
    return updateState;
  }
  if (feed.private && !process.env.GH_TOKEN && !process.env.GITHUB_TOKEN) {
    broadcast({phase:'private',message:'Repositório privado: forneça GH_TOKEN de leitura no ambiente do seu PC para consultar releases, ou configure um feed público.',version:null,progress:0});
    return updateState;
  }
  checking = true;
  try { await autoUpdater.checkForUpdates(); }
  catch { reportError(); }
  finally { checking = false; }
  return updateState;
}
async function download() {
  if (updateState.phase !== 'available' || downloading) return updateState;
  downloading = true;
  broadcast({phase:'downloading',message:'Preparando download…',progress:0});
  try { await autoUpdater.downloadUpdate(); }
  catch { reportError(); }
  finally { downloading = false; }
  return updateState;
}
function install() {
  if (!app.isPackaged || updateState.phase !== 'downloaded') return false;
  // Open windows must be closed before the updater replaces files.
  if (game && !game.isDestroyed()) return false;
  autoUpdater.quitAndInstall(true, true);
  return true;
}
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const win = game || launcher;
    if (win && !win.isDestroyed()) { if (win.isMinimized()) win.restore(); win.show(); win.focus(); }
  });
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    register('info', async () => ({
      version: app.getVersion(),
      changelog: await fs.readFile(path.join(__dirname, 'novidades.txt'), 'utf8').catch(() => 'Novidades indisponíveis.'),
      state: updateState,
      repository: feed ? feed.owner + '/' + feed.repo : 'GENESIS'
    }));
    register('play', () => { play(); return true; });
    register('check', check);
    register('download', download);
    register('install', install);
    createLauncher();
    void check();
  });
  app.on('window-all-closed', () => app.quit());
}
