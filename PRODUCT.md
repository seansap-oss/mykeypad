# My Keypad — Product Spec (v2.0)

## 1. Purpose
My Keypad turns an old smartphone into a customizable, local-first desk control panel, 4-way audio/tab jog dial, Boss Key controller, and Claude Code approval deck for Windows (with macOS support) over local Wi-Fi on port 4040.

## 2. Core User Flows
1. **Live Claude Code Approval**: Claude Code `PermissionRequest` -> `hooks/claude-hook.js` -> Server WebSocket push -> Phone wakes and displays Allow/Deny -> Returns `hookSpecificOutput` JSON.
2. **4-Way Floating / Docked Jog Dial**: Rotate for volume (with configurable sensitivity) or Chrome tab switching; center tap for dynamic Play/Pause or assigned action; 4-way swipe (Up/Down/Left/Right) for tracks, mute, or Chrome tabs. Resizable (`110-260px`), translucent (`25-100%`), draggable in Floating mode, or collapsible into the top mini-pill.
3. **Android-Style Resizable Grid & Button Creator**: Configurable Portrait (3-5 cols) and Landscape (4-8 cols) grid with per-tile sizes (`1x1`, `2x1`, `1x2`, `2x2`), drag-to-reorder, Top 3 Most Used auto-pinning, and custom button creation saved to `data/settings.json`.
4. **Smart Hide Browsers (Boss Key + Decoy Mode)**: Minimizes all browser windows and optionally opens 1-2 configured decoy URLs side-by-side. Show Browsers restores all hidden browser windows.
5. **Dual-Mode Screenshot & Voice Controls**: 1 tap captures full screen to `Pictures\Screenshots` + clipboard; quick 2 taps triggers Windows Snipping Tool (`Win+Shift+S`). One-tap Wispr Flow Record/Stop, ChatGPT Voice, Gemini, Antigravity, VS Code, Terminal, and Prev/Next Chrome Tab.

## 3. Data Ownership & Security
- Settings and layouts persist locally in `data/settings.json`.
- Optional `MYKEYPAD_PIN` header guards mutating endpoints on shared Wi-Fi.
- Destructive actions (`kill-active`, `lock-pc`) enforce two-tap confirmation.

## 4. Non-Goals (v2.0)
- No cloud relay outside local Wi-Fi.
- No multi-user accounts.
