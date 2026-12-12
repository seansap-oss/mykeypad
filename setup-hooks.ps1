$ErrorActionPreference = "Stop"

$claudeDir = Join-Path $env:USERPROFILE ".claude"
$settingsPath = Join-Path $claudeDir "settings.json"
$hookScript = (Resolve-Path (Join-Path $PSScriptRoot "hooks\claude-hook.js")).Path -replace "\\", "/"

if (-not (Test-Path $claudeDir)) {
  New-Item -ItemType Directory -Path $claudeDir -Force | Out-Null
}

$settings = @{}
if (Test-Path $settingsPath) {
  Copy-Item $settingsPath "$settingsPath.bak" -Force
  $raw = Get-Content $settingsPath -Raw
  if ($raw.Trim().Length -gt 0) {
    $settings = $raw | ConvertFrom-Json -AsHashtable
  }
}

if (-not $settings.ContainsKey("hooks") -or -not ($settings["hooks"] -is [hashtable])) {
  $settings["hooks"] = @{}
}

$settings["hooks"]["PermissionRequest"] = @(
  @{
    matcher = ""
    hooks = @(
      @{
        type = "command"
        command = "node `"$hookScript`" permission"
      }
    )
  }
)

$settings["hooks"]["Stop"] = @(
  @{
    matcher = ""
    hooks = @(
      @{
        type = "command"
        command = "node `"$hookScript`" stop"
      }
    )
  }
)

$settings | ConvertTo-Json -Depth 10 | Set-Content -Path $settingsPath -Encoding UTF8
Write-Host "My Keypad hooks installed into $settingsPath (backup saved at $settingsPath.bak)" -ForegroundColor Green
