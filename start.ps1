$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

if (-not (Test-Path "node_modules") -or -not (Test-Path "client\dist")) {
  Write-Host "Installing dependencies and building My Keypad v3.2.0 UI..." -ForegroundColor Cyan
  npm run setup
}

# Ensure Windows Firewall allows port 4040 for phone connections
$fw = Get-NetFirewallRule -DisplayName "My Keypad 4040" -ErrorAction SilentlyContinue
if (-not $fw) {
  Write-Host "Opening Windows Firewall port 4040 (click Yes if UAC asks)..." -ForegroundColor Yellow
  try {
    Start-Process powershell.exe -Verb RunAs -Wait -ArgumentList "-NoProfile -Command New-NetFirewallRule -DisplayName 'My Keypad 4040' -Direction Inbound -Protocol TCP -LocalPort 4040 -Profile Any -Action Allow"
  } catch {
    Write-Host "Skipped firewall prompt - you can still connect via USB." -ForegroundColor DarkGray
  }
}

# Bridge USB cable automatically if adb is installed
if (Get-Command adb -ErrorAction SilentlyContinue) {
  adb reverse tcp:4040 tcp:4040 2>$null | Out-Null
}

Write-Host "Starting My Keypad v3.2.0 on port 4040..." -ForegroundColor Green
npm start
