$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
if (-not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) {throw 'Instala Node.js 22.12 o superior y vuelve a abrir la terminal.'}
if (-not (Test-Path -LiteralPath 'node_modules')) {& npm.cmd ci; if($LASTEXITCODE -ne 0){exit $LASTEXITCODE}}
& npm.cmd run dev
exit $LASTEXITCODE
