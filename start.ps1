$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

if (-not (Test-Path "node_modules") -or -not (Test-Path "client\dist")) {
  Write-Host "Installing dependencies and building My Keypad PWA..." -ForegroundColor Cyan
  npm run setup
}

Write-Host "Starting My Keypad on port 4040..." -ForegroundColor Green
Write-Host "Tip: If your phone cannot connect, run PowerShell as Administrator once and allow port 4040:" -ForegroundColor Yellow
Write-Host "New-NetFirewallRule -DisplayName 'My Keypad 4040' -Direction Inbound -Protocol TCP -LocalPort 4040 -Action Allow" -ForegroundColor DarkGray
npm start
