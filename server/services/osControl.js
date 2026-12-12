const { execFile } = require('child_process');
const os = require('os');

const PLATFORM = os.platform();

const WIN_VK = {
  'media-play-pause': 0xB3,
  'media-next': 0xB0,
  'media-prev': 0xB1,
  'volume-mute': 0xAD,
  'volume-down': 0xAE,
  'volume-up': 0xAF,
};

function runPowerShell(script) {
  return new Promise((resolve, reject) => {
    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', script],
      { timeout: 8000 },
      (err, stdout, stderr) => {
        if (err) {
          return reject(new Error(stderr || err.message));
        }
        resolve((stdout || '').trim());
      }
    );
  });
}

function runAppleScript(script) {
  return new Promise((resolve, reject) => {
    execFile('osascript', ['-e', script], { timeout: 8000 }, (err, stdout, stderr) => {
      if (err) {
        return reject(new Error(stderr || err.message));
      }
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

async function executeAction(action) {
  if (PLATFORM === 'win32') {
    if (WIN_VK[action]) {
      await runPowerShell(winVirtualKeyScript(WIN_VK[action]));
      return { action, ok: true, detail: `Sent key ${action}` };
    }

    if (action === 'kill-active') {
      const script = `
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public class WinFocus {
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);
}
"@
$hwnd = [WinFocus]::GetForegroundWindow()
[uint32]$procId = 0
[WinFocus]::GetWindowThreadProcessId($hwnd, [ref]$procId) | Out-Null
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
      return { action, ok: true, detail: out || 'Checked foreground window' };
    }

    if (action === 'lock-pc') {
      await runPowerShell('rundll32.exe user32.dll,LockWorkStation');
      return { action, ok: true, detail: 'Workstation locked' };
    }

    if (action === 'open-terminal') {
      await runPowerShell('Start-Process wt.exe -ErrorAction SilentlyContinue; if (-not $?) { Start-Process powershell.exe }');
      return { action, ok: true, detail: 'Opened terminal' };
    }
  }

  if (PLATFORM === 'darwin') {
    const macMap = {
      'media-play-pause': 'tell application "System Events" to key code 16 using {command down}',
      'media-next': 'tell application "Music" to next track',
      'media-prev': 'tell application "Music" to previous track',
      'volume-mute': 'set volume output muted not (output muted of (get volume settings))',
      'volume-up': 'set volume output volume ((output volume of (get volume settings)) + 8)',
      'volume-down': 'set volume output volume ((output volume of (get volume settings)) - 8)',
      'open-terminal': 'tell application "Terminal" to activate',
      'lock-pc': 'tell application "System Events" to keystroke "q" using {control down, command down}',
    };
    if (macMap[action]) {
      await runAppleScript(macMap[action]);
      return { action, ok: true, detail: `Executed ${action}` };
    }
    if (action === 'kill-active') {
      const out = await runAppleScript(
        `tell application "System Events" to set frontApp to name of first application process whose frontmost is true
if frontApp is not "Finder" then do shell script "killall -9 " & quoted form of frontApp
return frontApp`
      );
      return { action, ok: true, detail: `Closed ${out}` };
    }
  }

  const err = new Error(`Unsupported action "${action}" on ${PLATFORM}`);
  err.statusCode = 400;
  throw err;
}

module.exports = {
  executeAction,
  ALLOWED_ACTIONS: [
    'media-play-pause',
    'media-next',
    'media-prev',
    'volume-mute',
    'volume-up',
    'volume-down',
    'kill-active',
    'lock-pc',
    'open-terminal',
  ],
};
