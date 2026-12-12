$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
if (-not (Test-Path "node_modules") -or -not (Test-Path "client\dist")) {
  Write-Host "Installing dependencies and building My Keypad v3.1.1.1 PWA..." -ForegroundColor Cyan
  npm run setup
}
Write-Host "Starting My Keypad v3.1.1.1 on port 4040..." -ForegroundColor Green
npm start
