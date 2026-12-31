'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const cp = require('node:child_process');
const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root,p),'utf8');
const pkg = JSON.parse(read('package.json'));
const lock = JSON.parse(read('package-lock.json'));
const html = read('index.html');
const memory = html.match(/^<!--\r?\n([\s\S]*?)\r?\n-->/);
assert(memory, 'O bloco de memória deve ser a primeira coisa do index.html.');
assert.equal(memory[1].replace(/\r\n/g,'\n'),read('GPT.md').trimEnd().replace(/\r\n/g,'\n'),'GPT.md e memória HTML divergentes.');
assert.match(pkg.version,/^\d+\.\d+\.\d+$/);
assert.equal(lock.version,pkg.version,'package-lock.json desatualizado.');
assert.equal(lock.packages[''].version,pkg.version);
assert(memory[1].includes('Versão: '+pkg.version),'Memória desatualizada.');
assert(read('novidades.txt').includes('v'+pkg.version),'Changelog desatualizado.');
assert(html.includes('ALPHA '+pkg.version),'Versão visual divergente.');
for(const file of ['index.html','launcher.html']){
  const scripts=[...read(file).matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert(scripts.length>0);
  for(const script of scripts)new vm.Script(script[1],{filename:file});
}
for(const file of ['main.js','preload.js']) {
  const check=cp.spawnSync(process.execPath,['--check',path.join(root,file)],{encoding:'utf8'});
  assert.equal(check.status,0,check.stderr);
}
const data=html.match(/const planets = (\[[\s\S]*?\]);/);
assert(data);
const planets=vm.runInNewContext(data[1]);
assert.equal(planets.length,9,'Deve haver 1 estrela e 8 planetas.');
assert.equal(planets.filter(p=>p.orbit===0).length,1);
assert.equal(planets.filter(p=>p.type.includes('Habitável')).length,1);
assert.equal(new Set(planets.map(p=>p.id)).size,9);
assert.equal(pkg.build.publish[0].provider,'github');
assert.equal(pkg.build.publish[0].private,false);
assert(!('token' in pkg.build.publish[0]));
assert.equal(pkg.repository.url,'https://github.com/'+pkg.build.publish[0].owner+'/'+pkg.build.publish[0].repo+'.git');
assert.equal(pkg.build.win.target[0].target,'nsis');
assert(pkg.build.files.every(p=>fs.existsSync(path.join(root,p))));
console.log('OK: versão, memória, changelog, sintaxe JS, 9 corpos, 1 planeta habitável e configuração do pacote.');
