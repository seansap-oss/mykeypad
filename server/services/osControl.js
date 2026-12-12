const { execFile } = require('child_process');
const os = require('os');
const settingsRepo = require('../repos/settingsRepo');

const PLATFORM = os.platform();
let currentVolume = 68;
let lastActiveApp = 'Desktop';

const WIN_VK = {
  'media-play-pause': 0xB3,
  'media-next': 0xB0,
  'media-prev': 0xB1,
  'volume-mute': 0xAD,
  'volume-down': 0xAE,
  'volume-up': 0xAF,
  'key-escape': 0x1B,
};

function runPowerShell(script, timeout = 9000) {
  return new Promise((resolve, reject) => {
    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', script],
      { timeout },
      (err, stdout, stderr) => {
        if (err) return reject(new Error((stderr || err.message || '').trim()));
        resolve((stdout || '').trim());
      }
    );
  });
}

function runAppleScript(script, timeout = 8000) {
  return new Promise((resolve, reject) => {
    execFile('osascript', ['-e', script], { timeout }, (err, stdout, stderr) => {
      if (err) return reject(new Error((stderr || err.message || '').trim()));
      resolve((stdout || '').trim());
    });
  });
}

function winVirtualKeyScript(vkCode) {
  return `
$sig = '[DllImport("user32.dll")] public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, UIntPtr dwExtraInfo);'
$k = Add-Type -MemberDefinition $sig -Name 'Win32Key' -Namespace 'MyKeypad' -PassThru
$k::keybd_event(${vkCode}, 0, 0, [UIntPtr]::Zero)
$k::keybd_event(${vkCode}, 0, 2, [UIntPtr]::Zero)
`;
}

function winComboScript(vks) {
  const downs = vks.map((v) => `$k::keybd_event(${v}, 0, 0, [UIntPtr]::Zero)`).join('\n');
  const ups = [...vks].reverse().map((v) => `$k::keybd_event(${v}, 0, 2, [UIntPtr]::Zero)`).join('\n');
  return `
$sig = '[DllImport("user32.dll")] public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, UIntPtr dwExtraInfo);'
$k = Add-Type -MemberDefinition $sig -Name 'Win32Combo' -Namespace 'MyKeypad' -PassThru
${downs}
Start-Sleep -Milliseconds 35
${ups}
`;
}

function escapePsSingle(str) {
  return String(str || '').replace(/'/g, "''");
}

async function getActiveWindow() {
  try {
    if (PLATFORM === 'win32') {
      const script = `
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public class WinActive {
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint pid);
}
"@
$h = [WinActive]::GetForegroundWindow()
[uint32]$pidOut = 0
[WinActive]::GetWindowThreadProcessId($h, [ref]$pidOut) | Out-Null
if ($pidOut -gt 0) {
  $p = Get-Process -Id $pidOut -ErrorAction SilentlyContinue
  if ($p) { Write-Output $p.ProcessName }
}
`;
      const name = await runPowerShell(script, 2500);
      if (name) {
        const prettyMap = {
          chrome: 'Chrome',
          msedge: 'Edge',
          firefox: 'Firefox',
          brave: 'Brave',
          Code: 'VS Code',
          WindowsTerminal: 'Terminal',
          powershell: 'PowerShell',
          explorer: 'Explorer',
          Antigravity: 'Antigravity',
          ChatGPT: 'Codex',
        };
        lastActiveApp = prettyMap[name] || name;
      }
      return lastActiveApp;
    }
    if (PLATFORM === 'darwin') {
      const name = await runAppleScript('tell application "System Events" to get name of first application process whose frontmost is true', 2500);
      if (name) lastActiveApp = name;
      return lastActiveApp;
    }
  } catch {
    return lastActiveApp;
  }
  return lastActiveApp;
}

async function setVolume(targetPercent) {
  const clamped = Math.max(0, Math.min(100, Math.round(Number(targetPercent) || 0)));
  const delta = clamped - currentVolume;
  currentVolume = clamped;

  if (PLATFORM === 'win32' && delta !== 0) {
    const steps = Math.max(1, Math.min(25, Math.round(Math.abs(delta) / 2)));
    const vk = delta >= 0 ? 0xAF : 0xAE;
    const script = `
$sig = '[DllImport("user32.dll")] public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, UIntPtr dwExtraInfo);'
$k = Add-Type -MemberDefinition $sig -Name 'Win32Vol' -Namespace 'MyKeypad' -PassThru
for ($i = 0; $i -lt ${steps}; $i++) {
  $k::keybd_event(${vk}, 0, 0, [UIntPtr]::Zero)
  $k::keybd_event(${vk}, 0, 2, [UIntPtr]::Zero)
}
`;
    await runPowerShell(script);
  } else if (PLATFORM === 'darwin') {
    await runAppleScript(`set volume output volume ${clamped}`);
  }
  return { ok: true, volume: currentVolume };
}

function getVolume() {
  return currentVolume;
}

async function executeBuiltinAction(action) {
  const settings = settingsRepo.loadSettings();

  if (PLATFORM === 'win32') {
    if (WIN_VK[action]) {
      await runPowerShell(winVirtualKeyScript(WIN_VK[action]));
      if (action === 'volume-up') currentVolume = Math.min(100, currentVolume + 4);
      if (action === 'volume-down') currentVolume = Math.max(0, currentVolume - 4);
      return { action, ok: true, volume: currentVolume, detail: action === 'key-escape' ? 'Pressed Esc' : `Sent ${action}` };
    }

    if (action === 'tab-next') {
      await runPowerShell(winComboScript([0x11, 0x09]));
      return { action, ok: true, detail: 'Next browser tab' };
    }

    if (action === 'tab-prev') {
      await runPowerShell(winComboScript([0x11, 0x10, 0x09]));
      return { action, ok: true, detail: 'Previous browser tab' };
    }

    if (action === 'screenshot-full') {
      const script = `
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
$bounds = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
$bmp = New-Object System.Drawing.Bitmap($bounds.Width, $bounds.Height)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.CopyFromScreen($bounds.Location, [System.Drawing.Point]::Empty, $bounds.Size)
$dir = Join-Path ([Environment]::GetFolderPath('MyPictures')) 'Screenshots'
New-Item -ItemType Directory -Path $dir -Force | Out-Null
$file = Join-Path $dir ("MyKeypad_" + (Get-Date -Format "yyyyMMdd_HHmmss") + ".png")
$bmp.Save($file, [System.Drawing.Imaging.ImageFormat]::Png)
[System.Windows.Forms.Clipboard]::SetImage($bmp)
$g.Dispose(); $bmp.Dispose()
Write-Output "Saved full screenshot"
`;
      const out = await runPowerShell(script);
      return { action, ok: true, detail: out || 'Full screenshot saved & copied' };
    }

    if (action === 'screenshot-snip') {
      await runPowerShell(winComboScript([0x5B, 0x10, 0x53]));
      return { action, ok: true, detail: 'Snipping Tool standby ready' };
    }

    if (action === 'hide-browsers') {
      const decoy1 = escapePsSingle(settings.bossKey?.decoyUrl1 || '');
      const decoy2 = escapePsSingle(settings.bossKey?.decoyUrl2 || '');
      const openDecoys = Boolean(settings.bossKey?.openDecoys && (decoy1 || decoy2));
      const script = `
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public class WinBoss {
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
  [DllImport("user32.dll")] public static extern bool MoveWindow(IntPtr hWnd, int X, int Y, int nWidth, int nHeight, bool bRepaint);
}
"@
Add-Type -AssemblyName System.Windows.Forms
$browsers = @('chrome', 'msedge', 'brave', 'firefox', 'opera')
Get-Process | Where-Object { $browsers -contains $_.ProcessName -and $_.MainWindowHandle -ne 0 } | ForEach-Object {
  [WinBoss]::ShowWindow($_.MainWindowHandle, 6) | Out-Null
}
${
  openDecoys
    ? `
$wa = [System.Windows.Forms.Screen]::PrimaryScreen.WorkingArea
$halfW = [int]($wa.Width / 2)
$urls = @('${decoy1}', '${decoy2}') | Where-Object { $_.Trim().Length -gt 0 }
if ($urls.Count -eq 1) {
  Start-Process $urls[0]
} elseif ($urls.Count -ge 2) {
  $p1 = Start-Process "msedge.exe" -ArgumentList "--new-window", $urls[0] -PassThru -ErrorAction SilentlyContinue
  if (-not $p1) { $p1 = Start-Process "chrome.exe" -ArgumentList "--new-window", $urls[0] -PassThru -ErrorAction SilentlyContinue }
  Start-Sleep -Milliseconds 600
  $p2 = Start-Process "msedge.exe" -ArgumentList "--new-window", $urls[1] -PassThru -ErrorAction SilentlyContinue
  if (-not $p2) { $p2 = Start-Process "chrome.exe" -ArgumentList "--new-window", $urls[1] -PassThru -ErrorAction SilentlyContinue }
  Start-Sleep -Milliseconds 800
  if ($p1 -and $p1.MainWindowHandle -ne 0) { [WinBoss]::MoveWindow($p1.MainWindowHandle, $wa.X, $wa.Y, $halfW, $wa.Height, $true) | Out-Null }
  if ($p2 -and $p2.MainWindowHandle -ne 0) { [WinBoss]::MoveWindow($p2.MainWindowHandle, $wa.X + $halfW, $wa.Y, $halfW, $wa.Height, $true) | Out-Null }
}
Write-Output "Browsers hidden & decoy opened"
`
    : 'Write-Output "All browsers minimized"'
}
`;
      const out = await runPowerShell(script, 12000);
      return { action, ok: true, detail: out || 'Browsers hidden' };
    }

    if (action === 'show-browsers') {
      const script = `
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public class WinRestore {
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
}
"@
$browsers = @('chrome', 'msedge', 'brave', 'firefox', 'opera')
Get-Process | Where-Object { $browsers -contains $_.ProcessName -and $_.MainWindowHandle -ne 0 } | ForEach-Object {
  [WinRestore]::ShowWindow($_.MainWindowHandle, 9) | Out-Null
  [WinRestore]::SetForegroundWindow($_.MainWindowHandle) | Out-Null
}
Write-Output "Browsers restored"
`;
      const out = await runPowerShell(script);
      return { action, ok: true, detail: out || 'Browsers restored' };
    }

    if (action === 'wispr-toggle') {
      const hk = settings.hotkeys?.wispr || 'ctrl+win';
      const map = { 'ctrl+win': [0x11, 0x5B], 'alt+space': [0x12, 0x20], 'ctrl+shift+space': [0x11, 0x10, 0x20] };
      await runPowerShell(winComboScript(map[hk] || [0x11, 0x5B]));
      return { action, ok: true, detail: `Wispr Flow (${hk}) toggled` };
    }

    if (action === 'mic-mute') {
      await runPowerShell(winComboScript([0x5B, 0x12, 0x4B]));
      return { action, ok: true, detail: 'Mic mute toggled' };
    }

    if (action === 'app-gemini-web' || action === 'app-gemini') {
      await runPowerShell('Start-Process "https://gemini.google.com/app"');
      return { action, ok: true, detail: 'Opened Gemini (Web)' };
    }

    if (action === 'app-gemini-app') {
      const script = `
$chrome = "$env:ProgramFiles\Google\Chrome\Application\chrome.exe"
if (-not (Test-Path $chrome)) { $chrome = "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe" }
if (Test-Path $chrome) {
  Start-Process $chrome -ArgumentList "--app=https://gemini.google.com/app"
} else {
  Start-Process "msedge.exe" -ArgumentList "--app=https://gemini.google.com/app"
}
`;
      await runPowerShell(script);
      return { action, ok: true, detail: 'Opened Gemini App window' };
    }

    if (action === 'app-chatgpt') {
      await runPowerShell('Start-Process "https://chatgpt.com/"');
      return { action, ok: true, detail: 'Opened ChatGPT (Web)' };
    }

    if (action === 'app-codex-app') {
      const script = `
$p = Get-Process | Where-Object { $_.ProcessName -like '*ChatGPT*' -or $_.ProcessName -like '*Codex*' } | Select-Object -First 1
if ($p -and $p.MainWindowHandle -ne 0) {
  Add-Type -TypeDefinition 'using System; using System.Runtime.InteropServices; public class CdxF { [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h); }'
  [CdxF]::SetForegroundWindow($p.MainWindowHandle) | Out-Null
} else {
  Start-Process "shell:AppsFolder\OpenAI.ChatGPT-Desktop_2p2nqsd0c76g0!ChatGPT" -ErrorAction SilentlyContinue
  if (-not $?) {
    Start-Process "chrome.exe" -ArgumentList "--app=https://chatgpt.com/" -ErrorAction SilentlyContinue
  }
}
`;
      await runPowerShell(script);
      return { action, ok: true, detail: 'Opened Codex App' };
    }

    if (action === 'app-aistudio') {
      await runPowerShell('Start-Process "https://aistudio.google.com/"');
      return { action, ok: true, detail: 'Opened Google AI Studio' };
    }

    if (action === 'app-google-flow') {
      await runPowerShell('Start-Process "https://labs.google/fx/tools/flow"');
      return { action, ok: true, detail: 'Opened Google Flow' };
    }

    if (action === 'app-vscode') {
      await runPowerShell('Start-Process "code" -ErrorAction SilentlyContinue; if (-not $?) { Start-Process "$env:LOCALAPPDATA\Programs\Microsoft VS Code\Code.exe" -ErrorAction SilentlyContinue }');
      return { action, ok: true, detail: 'Opened VS Code' };
    }

    if (action === 'app-antigravity') {
      const script = `
$p = Get-Process | Where-Object { $_.ProcessName -like '*Antigravity*' -and $_.MainWindowHandle -ne 0 } | Select-Object -First 1
if ($p) {
  Add-Type -TypeDefinition 'using System; using System.Runtime.InteropServices; public class AGF { [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h); }'
  [AGF]::SetForegroundWindow($p.MainWindowHandle) | Out-Null
} else {
  Start-Process "antigravity" -ErrorAction SilentlyContinue
}
`;
      await runPowerShell(script);
      return { action, ok: true, detail: 'Focused Antigravity' };
    }

    if (action === 'app-terminal') {
      await runPowerShell('Start-Process wt.exe -ErrorAction SilentlyContinue; if (-not $?) { Start-Process powershell.exe }');
      return { action, ok: true, detail: 'Opened Terminal' };
    }

    if (action === 'lock-pc') {
      await runPowerShell('rundll32.exe user32.dll,LockWorkStation');
      return { action, ok: true, detail: 'Workstation locked' };
    }

    if (action === 'kill-active') {
      const script = `
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public class WinFocusKill {
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint pid);
}
"@
$hwnd = [WinFocusKill]::GetForegroundWindow()
[uint32]$procId = 0
[WinFocusKill]::GetWindowThreadProcessId($hwnd, [ref]$procId) | Out-Null
if ($procId -gt 0) {
  $p = Get-Process -Id $procId -ErrorAction SilentlyContinue
  $protected = @('explorer', 'dwm', 'csrss', 'winlogon', 'svchost', 'ApplicationFrameHost')
  if ($p -and ($protected -notcontains $p.ProcessName)) {
    Stop-Process -Id $procId -Force
    Write-Output "Closed $($p.ProcessName)"
  } else {
    Write-Output "Skipped protected process"
  }
}
`;
      const out = await runPowerShell(script);
      return { action, ok: true, detail: out || 'Checked active window' };
    }
  }

  return { action, ok: true, detail: `Triggered ${action}` };
}

async function executeCustomAction({ actionType, actionValue }) {
  if (actionType === 'builtin') {
    return executeBuiltinAction(actionValue);
  }
  if (actionType === 'chrome-profile') {
    const profileDir = escapePsSingle(String(actionValue || 'Default').trim());
    if (PLATFORM === 'win32') {
      const script = `
$chrome = "$env:ProgramFiles\Google\Chrome\Application\chrome.exe"
if (-not (Test-Path $chrome)) { $chrome = "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe" }
if (Test-Path $chrome) {
  Start-Process $chrome -ArgumentList "--profile-directory=${profileDir}"
} else {
  Start-Process "chrome.exe" -ArgumentList "--profile-directory=${profileDir}"
}
`;
      await runPowerShell(script);
    }
    return { action: `chrome:${profileDir}`, ok: true, detail: `Opened Chrome (${profileDir})` };
  }
  if (actionType === 'url') {
    const safeUrl = String(actionValue || '').trim();
    if (!/^https?:\/\//i.test(safeUrl)) {
      const err = new Error('Custom URL must start with http:// or https://');
      err.statusCode = 400;
      throw err;
    }
    if (PLATFORM === 'win32') await runPowerShell(`Start-Process '${escapePsSingle(safeUrl)}'`);
    return { action: safeUrl, ok: true, detail: `Opened ${safeUrl}` };
  }
  if (actionType === 'app') {
    const safeApp = escapePsSingle(String(actionValue || '').trim());
    if (!safeApp) throw new Error('App path is required');
    if (PLATFORM === 'win32') await runPowerShell(`Start-Process '${safeApp}'`);
    return { action: safeApp, ok: true, detail: `Launched ${safeApp}` };
  }
  if (actionType === 'hotkey') {
    const keys = escapePsSingle(String(actionValue || '').trim());
    if (PLATFORM === 'win32') {
      await runPowerShell(`Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('${keys}')`);
    }
    return { action: keys, ok: true, detail: `Sent hotkey ${keys}` };
  }
  throw new Error(`Unknown actionType: ${actionType}`);
}

module.exports = {
  executeBuiltinAction,
  executeCustomAction,
  setVolume,
  getVolume,
  getActiveWindow,
};
