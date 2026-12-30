param([string]$Previous)
$ErrorActionPreference = 'Stop'
if ($env:RUNNER_ENVIRONMENT -ne 'github-hosted') { throw 'Use somente no runner Windows descartável.' }
$version = (Get-Content package.json -Raw | ConvertFrom-Json).version
if ($Previous) {
  if ($Previous -notmatch '^v\d+\.\d+\.\d+$') { throw 'Tag anterior inválida.' }
  $from = $Previous.Substring(1)
  $setup = "GENESIS-Setup-$from-x64.exe"
  gh release download $Previous --pattern $setup
  if ($LASTEXITCODE -ne 0) { throw 'Falha ao baixar instalador anterior.' }
} else {
  $from = '0.0.0'
  $setup = "dist/GENESIS-Setup-$from-x64.exe"
  Write-Host 'Primeira release. Gerando build de teste 0.0.0 sem publicação.'
  npm run dist -- --config.extraMetadata.version=0.0.0
  if ($LASTEXITCODE -ne 0) { throw 'Falha ao gerar o instalador de teste.' }
}
& "$PSScriptRoot/install.ps1" -Setup $setup -Version $from
$exe = Join-Path $env:LOCALAPPDATA 'Programs\GENESIS\GENESIS.exe'
node tests/windows.cjs upgrade $exe $from
if ($LASTEXITCODE -ne 0) { throw 'Falha ao acionar atualização pelo launcher.' }
$deadline = (Get-Date).AddMinutes(3)
do {
  Start-Sleep -Seconds 2
  $app = Get-Process -Name GENESIS -ErrorAction SilentlyContinue | Where-Object { $_.Path -eq $exe -and $_.MainWindowHandle -ne 0 -and $_.MainWindowTitle -like '*Launcher*' }
  if ($app -and (Get-Item -LiteralPath $exe).VersionInfo.ProductVersion -in @($version, "$version.0")) { break }
} while ((Get-Date) -lt $deadline)
if (!$app -or (Get-Item -LiteralPath $exe).VersionInfo.ProductVersion -notin @($version, "$version.0")) { throw 'A nova versão não reiniciou.' }
Write-Host "Reinício automático confirmado: $from -> $version"
if (!$app.CloseMainWindow() -or !$app.WaitForExit(15000)) { throw 'Falha ao fechar launcher reiniciado.' }
node tests/windows.cjs current $exe
if ($LASTEXITCODE -ne 0) { throw 'Falha ao abrir a versão atual após instalar.' }
