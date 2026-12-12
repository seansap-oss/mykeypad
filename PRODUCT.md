# My Keypad — Product Spec (v1.0)

## 1. Purpose
My Keypad turns an old smartphone into a dedicated, local-first desk control panel and Claude Code approval deck for a Windows PC (with macOS support), running over local Wi-Fi on port 4040 with zero cloud servers.

## 2. Core User Flows
1. **Live Claude Code Approval**: Claude Code triggers `PermissionRequest` -> `hooks/claude-hook.js` POSTs to `http://127.0.0.1:4040/api/claude-hook` -> Server pushes request via WebSocket to the phone -> User taps **Allow** or **Deny** -> Server returns `hookSpecificOutput` JSON to Claude Code.
   - *Check*: Tapping "Test Hook" on the phone triggers a simulated approval card and resolves cleanly.
2. **OS & Media Control**: User taps a tile in the 3x3 Stream Deck grid -> Phone POSTs `/api/os/:action` -> Server runs native Windows PowerShell / macOS AppleScript bridge -> PC executes action and returns `{ ok: true }`.
   - *Check*: Destructive actions (`kill-active`, `lock-pc`) require a two-tap confirmation on the phone.
3. **Pomodoro & OLED Night Clock**: User runs a 25/5 focus timer on the phone, or switches to ultra-dim pure-black OLED Night Clock mode (auto-enabled 23:00-06:00, auto-wakes on incoming Claude Code requests).
   - *Check*: Layout fits cleanly at 360px mobile width with no horizontal overflow.

## 3. Data Ownership & Security
- All state (pending hook requests, recent activity log) lives in PC memory.
- Only local-network devices can reach port 4040; optional `MYKEYPAD_PIN` header/token protects mutating endpoints if set.
- `PermissionRequest` hooks time out safely (120s) and fall back to the normal terminal prompt if the phone is disconnected.

## 4. Presentation Defaults
- 360px minimum mobile portrait width, pure-black (`#000000`) OLED-safe surface, single-line header (`whitespace-nowrap`).

## 5. Non-Goals (v1)
- No cloud relay or remote internet access outside local Wi-Fi.
- No multi-user accounts or database persistence.
- No custom macro drag-and-drop editor in UI.
