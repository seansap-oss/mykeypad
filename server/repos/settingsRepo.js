const fs = require('fs');
const { DATA_DIR, SETTINGS_FILE } = require('../config');

const DEFAULT_BUTTONS = [
  { id: 'wispr', label: 'Wispr Flow', icon: 'wispr', color: 'coral', actionType: 'builtin', actionValue: 'wispr-toggle', size: '2x1' },
  { id: 'hide-browsers', label: 'Hide Browsers', icon: 'hide-browser', color: 'rose', actionType: 'builtin', actionValue: 'hide-browsers', size: '2x1' },
  { id: 'vscode', label: 'VS Code', icon: 'vscode', color: 'blue', actionType: 'builtin', actionValue: 'app-vscode', size: '1x1' },
  { id: 'chatgpt', label: 'ChatGPT Voice', icon: 'chatgpt', color: 'emerald', actionType: 'builtin', actionValue: 'app-chatgpt', size: '1x1' },
  { id: 'antigravity', label: 'Antigravity', icon: 'antigravity', color: 'purple', actionType: 'builtin', actionValue: 'app-antigravity', size: '1x1' },
  { id: 'gemini', label: 'Gemini', icon: 'gemini', color: 'indigo', actionType: 'builtin', actionValue: 'app-gemini', size: '1x1' },
  { id: 'terminal', label: 'Terminal', icon: 'terminal', color: 'amber', actionType: 'builtin', actionValue: 'app-terminal', size: '1x1' },
  { id: 'tab-prev', label: 'Prev Tab', icon: 'tab-prev', color: 'cyan', actionType: 'builtin', actionValue: 'tab-prev', size: '1x1' },
  { id: 'tab-next', label: 'Next Tab', icon: 'tab-next', color: 'cyan', actionType: 'builtin', actionValue: 'tab-next', size: '1x1' },
  { id: 'show-browsers', label: 'Show Browsers', icon: 'show-browser', color: 'teal', actionType: 'builtin', actionValue: 'show-browsers', size: '1x1' },
  { id: 'screenshot', label: 'Screenshot 1x/2x', icon: 'screenshot', color: 'pink', actionType: 'builtin', actionValue: 'screenshot', size: '1x1' },
  { id: 'mic-mute', label: 'Mic Mute', icon: 'mic-mute', color: 'orange', actionType: 'builtin', actionValue: 'mic-mute', size: '1x1' },
  { id: 'play-pause', label: 'Play / Pause', icon: 'play-pause', color: 'green', actionType: 'builtin', actionValue: 'media-play-pause', size: '1x1' },
  { id: 'lock-pc', label: 'Lock PC', icon: 'lock', color: 'violet', actionType: 'builtin', actionValue: 'lock-pc', size: '1x1', confirm: true },
  { id: 'kill-app', label: 'Kill App', icon: 'skull', color: 'red', actionType: 'builtin', actionValue: 'kill-active', size: '1x1', confirm: true },
];

const DEFAULT_SETTINGS = {
  appSkin: 'obsidian',
  dialSkin: 'obsidian',
  showTop3: true,
  portraitCols: 3,
  landscapeCols: 6,
  dial: {
    mode: 'docked', // 'docked' | 'floating' | 'collapsed' | 'hidden'
    dockSide: 'left', // 'left' | 'right' (landscape)
    size: 184, // 110..260 px
    opacity: 92, // 25..100 %
    sensitivity: 1.0, // 0.4..2.5
    floatX: 20,
    floatY: 72,
    rotateAction: 'volume', // 'volume' | 'tabs'
    centerAction: 'media-play-pause',
    swipeUp: 'media-next',
    swipeDown: 'volume-mute',
    swipeLeft: 'tab-prev',
    swipeRight: 'tab-next',
  },
  bossKey: {
    openDecoys: true,
    decoyUrl1: 'https://news.ycombinator.com',
    decoyUrl2: 'https://docs.google.com',
  },
  hotkeys: {
    wispr: 'ctrl+win', // 'ctrl+win' | 'alt+space' | 'fn' | 'ctrl+shift+space'
  },
  usageCounts: {
    wispr: 5,
    'hide-browsers': 4,
    'lock-pc': 3,
  },
  buttons: DEFAULT_BUTTONS,
};

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function loadSettings() {
  try {
    if (!fs.existsSync(SETTINGS_FILE)) {
      return deepClone(DEFAULT_SETTINGS);
    }
    const raw = fs.readFileSync(SETTINGS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      ...deepClone(DEFAULT_SETTINGS),
      ...parsed,
      dial: { ...DEFAULT_SETTINGS.dial, ...(parsed.dial || {}) },
      bossKey: { ...DEFAULT_SETTINGS.bossKey, ...(parsed.bossKey || {}) },
      hotkeys: { ...DEFAULT_SETTINGS.hotkeys, ...(parsed.hotkeys || {}) },
      usageCounts: { ...DEFAULT_SETTINGS.usageCounts, ...(parsed.usageCounts || {}) },
      buttons: Array.isArray(parsed.buttons) && parsed.buttons.length > 0
        ? parsed.buttons
        : deepClone(DEFAULT_BUTTONS),
    };
  } catch (err) {
    console.error('[Settings Load Error]', err.message);
    return deepClone(DEFAULT_SETTINGS);
  }
}

function saveSettings(nextSettings) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const merged = {
    ...deepClone(DEFAULT_SETTINGS),
    ...nextSettings,
    dial: { ...DEFAULT_SETTINGS.dial, ...(nextSettings.dial || {}) },
    bossKey: { ...DEFAULT_SETTINGS.bossKey, ...(nextSettings.bossKey || {}) },
    hotkeys: { ...DEFAULT_SETTINGS.hotkeys, ...(nextSettings.hotkeys || {}) },
  };
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(merged, null, 2), 'utf8');
  return merged;
}

function resetSettings() {
  return saveSettings(deepClone(DEFAULT_SETTINGS));
}

module.exports = {
  DEFAULT_SETTINGS,
  loadSettings,
  saveSettings,
  resetSettings,
};
