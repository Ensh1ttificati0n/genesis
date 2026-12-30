param([Parameter(Mandatory)][string]$Setup, [Parameter(Mandatory)][string]$Version)
$ErrorActionPreference = 'Stop'
if ($env:RUNNER_ENVIRONMENT -ne 'github-hosted') { throw 'Use somente no runner Windows descartável.' }
$target = Join-Path $env:LOCALAPPDATA 'Programs\GENESIS'
$exe = Join-Path $target 'GENESIS.exe'
if (Test-Path -LiteralPath $exe) { throw 'Já existe uma instalação neste runner.' }
$process = Start-Process -FilePath (Resolve-Path -LiteralPath $Setup).Path -ArgumentList '/S',"/D=$target" -WindowStyle Hidden -Wait -PassThru
if ($process.ExitCode -ne 0) { throw "NSIS retornou $($process.ExitCode)" }
if ((Get-Item -LiteralPath $exe).VersionInfo.ProductVersion -notin @($Version, "$Version.0")) { throw 'Versão instalada incorreta.' }
Write-Host "NSIS instalou $Version em $target"
"INSTALLED_EXE=$exe" >> $env:GITHUB_ENV
