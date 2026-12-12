const fs = require('fs');
const { DATA_DIR, SETTINGS_FILE } = require('../config');

const V2_BUTTONS = [
  { id: 'wispr', label: 'Wispr Flow', icon: 'wispr', color: 'coral', actionType: 'builtin', actionValue: 'wispr-toggle', size: '2x1', category: 'ai', favorite: true },
  { id: 'hide-browsers', label: 'Hide Browsers', icon: 'hide-browser', color: 'rose', actionType: 'builtin', actionValue: 'hide-browsers', size: '2x1', category: 'system', favorite: true },
  { id: 'vscode', label: 'VS Code', icon: 'vscode', color: 'blue', actionType: 'builtin', actionValue: 'app-vscode', size: '1x1', category: 'coding' },
  { id: 'chatgpt', label: 'ChatGPT', icon: 'chatgpt', color: 'emerald', actionType: 'builtin', actionValue: 'app-chatgpt', size: '1x1', category: 'ai' },
  { id: 'antigravity', label: 'Antigravity', icon: 'antigravity', color: 'purple', actionType: 'builtin', actionValue: 'app-antigravity', size: '1x1', category: 'ai', favorite: true },
  { id: 'gemini', label: 'Gemini', icon: 'gemini', color: 'indigo', actionType: 'builtin', actionValue: 'app-gemini-web', size: '1x1', category: 'ai' },
  { id: 'terminal', label: 'Terminal', icon: 'terminal', color: 'amber', actionType: 'builtin', actionValue: 'app-terminal', size: '1x1', category: 'coding' },
  { id: 'tab-prev', label: 'Prev Tab', icon: 'tab-prev', color: 'cyan', actionType: 'builtin', actionValue: 'tab-prev', size: '1x1', category: 'system' },
  { id: 'tab-next', label: 'Next Tab', icon: 'tab-next', color: 'cyan', actionType: 'builtin', actionValue: 'tab-next', size: '1x1', category: 'system' },
  { id: 'show-browsers', label: 'Show Browsers', icon: 'show-browser', color: 'teal', actionType: 'builtin', actionValue: 'show-browsers', size: '1x1', category: 'system' },
  { id: 'screenshot', label: 'Screenshot 1x/2x', icon: 'screenshot', color: 'pink', actionType: 'builtin', actionValue: 'screenshot', size: '1x1', category: 'system' },
  { id: 'mic-mute', label: 'Mic Mute', icon: 'mic-mute', color: 'orange', actionType: 'builtin', actionValue: 'mic-mute', size: '1x1', category: 'system' },
  { id: 'lock-pc', label: 'Lock PC', icon: 'lock', color: 'violet', actionType: 'builtin', actionValue: 'lock-pc', size: '1x1', category: 'system', confirm: true },
];

const V3_BUTTONS = [
  { id: 'gemini-web', label: 'Gemini', icon: 'gemini', color: 'indigo', actionType: 'builtin', actionValue: 'app-gemini-web', size: '1x1', category: 'ai' },
  { id: 'gemini-app', label: 'Gemini', badge: 'APP', icon: 'gemini', color: 'blue', actionType: 'builtin', actionValue: 'app-gemini-app', size: '1x1', category: 'ai' },
  { id: 'chatgpt-web', label: 'ChatGPT', icon: 'chatgpt', color: 'emerald', actionType: 'builtin', actionValue: 'app-chatgpt', size: '1x1', category: 'ai' },
  { id: 'codex-app', label: 'Codex', badge: 'APP', icon: 'codex', color: 'teal', actionType: 'builtin', actionValue: 'app-codex-app', size: '1x1', category: 'ai' },
  { id: 'ai-studio', label: 'AI Studio', icon: 'aistudio', color: 'cyan', actionType: 'builtin', actionValue: 'app-aistudio', size: '1x1', category: 'ai' },
  { id: 'google-flow', label: 'Google Flow', icon: 'flow', color: 'purple', actionType: 'builtin', actionValue: 'app-google-flow', size: '1x1', category: 'ai' },
  { id: 'chrome-s', label: 'Chrome', badge: 'S', icon: 'chrome', color: 'blue', actionType: 'chrome-profile', actionValue: 'Default', size: '1x1', category: 'system' },
  { id: 'chrome-a', label: 'Chrome', badge: 'A', icon: 'chrome', color: 'amber', actionType: 'chrome-profile', actionValue: 'Profile 1', size: '1x1', category: 'system' },
  { id: 'vscode', label: 'VS Code', icon: 'vscode', color: 'blue', actionType: 'builtin', actionValue: 'app-vscode', size: '1x1', category: 'coding' },
  { id: 'antigravity', label: 'Antigravity', icon: 'antigravity', color: 'violet', actionType: 'builtin', actionValue: 'app-antigravity', size: '1x1', category: 'ai' },
  { id: 'wispr', label: 'Wispr Flow', icon: 'wispr', color: 'coral', actionType: 'builtin', actionValue: 'wispr-toggle', size: '1x1', category: 'ai' },
  { id: 'terminal', label: 'Terminal', icon: 'terminal', color: 'amber', actionType: 'builtin', actionValue: 'app-terminal', size: '1x1', category: 'coding' },
  { id: 'key-esc', label: 'Esc', icon: 'escape', color: 'indigo', actionType: 'builtin', actionValue: 'key-escape', size: '1x1', category: 'system' },
  { id: 'tab-prev', label: 'Prev Tab', icon: 'tab-prev', color: 'cyan', actionType: 'builtin', actionValue: 'tab-prev', size: '1x1', category: 'system' },
  { id: 'tab-next', label: 'Next Tab', icon: 'tab-next', color: 'cyan', actionType: 'builtin', actionValue: 'tab-next', size: '1x1', category: 'system' },
  { id: 'hide-browsers', label: 'Hide Browsers', icon: 'hide-browser', color: 'rose', actionType: 'builtin', actionValue: 'hide-browsers', size: '1x1', category: 'system' },
  { id: 'show-browsers', label: 'Show Browsers', icon: 'show-browser', color: 'teal', actionType: 'builtin', actionValue: 'show-browsers', size: '1x1', category: 'system' },
  { id: 'screenshot', label: 'Screenshot 1x/2x', icon: 'screenshot', color: 'pink', actionType: 'builtin', actionValue: 'screenshot', size: '1x1', category: 'system' },
  { id: 'lock-pc', label: 'Lock PC', icon: 'lock', color: 'violet', actionType: 'builtin', actionValue: 'lock-pc', size: '1x1', category: 'system', confirm: true },
  { id: 'kill-app', label: 'Kill App', icon: 'skull', color: 'red', actionType: 'builtin', actionValue: 'kill-active', size: '1x1', category: 'system', confirm: true },
];

const V32_BUTTONS = [
  // Primary hero row (matches v3.2 blueprint)
  { id: 'claude-approve', label: 'Claude Approve', badge: 'OK', icon: 'claude', color: 'cyan', actionType: 'builtin', actionValue: 'claude-approve-quick', size: '2x1', category: 'ai', favorite: true },
  { id: 'antigravity', label: 'Antigravity', icon: 'antigravity', color: 'violet', actionType: 'builtin', actionValue: 'antigravity-approve', size: '1x1', category: 'ai', favorite: true },
  { id: 'wispr', label: 'Wispr Flow', icon: 'wispr', color: 'coral', actionType: 'builtin', actionValue: 'wispr-toggle', size: '1x1', category: 'ai', favorite: true },

  // Comms, Chrome & Quick Utilities
  { id: 'whatsapp', label: 'WhatsApp', icon: 'whatsapp', color: 'emerald', actionType: 'builtin', actionValue: 'app-whatsapp', size: '1x1', category: 'system', favorite: true },
  { id: 'whatsapp-biz', label: 'WA Business', badge: 'B', icon: 'whatsapp-business', color: 'teal', actionType: 'builtin', actionValue: 'app-whatsapp-business', size: '1x1', category: 'system', favorite: true },
  { id: 'chrome-s', label: 'Chrome', badge: 'S', icon: 'chrome', color: 'blue', actionType: 'chrome-profile', actionValue: 'Default', size: '1x1', category: 'system', favorite: true },
  { id: 'calculator', label: 'Calculator', icon: 'calculator', color: 'indigo', actionType: 'builtin', actionValue: 'app-calculator', size: '1x1', category: 'system', favorite: true },

  // System & Coding
  { id: 'explorer', label: 'File Explorer', icon: 'explorer', color: 'amber', actionType: 'builtin', actionValue: 'app-explorer', size: '1x1', category: 'system', favorite: true },
  { id: 'win-search', label: 'Win Search', icon: 'win-search', color: 'cyan', actionType: 'builtin', actionValue: 'win-search', size: '1x1', category: 'system', favorite: true },
  { id: 'vscode', label: 'VS Code', icon: 'vscode', color: 'blue', actionType: 'builtin', actionValue: 'app-vscode', size: '1x1', category: 'coding', favorite: true },
  { id: 'terminal', label: 'Terminal', icon: 'terminal', color: 'amber', actionType: 'builtin', actionValue: 'app-terminal', size: '1x1', category: 'coding', favorite: true },

  // Boss Key, Media & AI Suite
  { id: 'boss-key', label: 'Boss Key', badge: 'MUTE', icon: 'boss-key', color: 'rose', actionType: 'builtin', actionValue: 'hide-browsers', size: '1x1', category: 'system', favorite: true },
  { id: 'youtube', label: 'YouTube', icon: 'youtube', color: 'red', actionType: 'builtin', actionValue: 'app-youtube', size: '1x1', category: 'media', favorite: true },
  { id: 'spotify', label: 'Spotify', icon: 'spotify', color: 'emerald', actionType: 'builtin', actionValue: 'app-spotify', size: '1x1', category: 'media' },
  { id: 'chrome-a', label: 'Chrome', badge: 'A', icon: 'chrome', color: 'amber', actionType: 'chrome-profile', actionValue: 'Profile 1', size: '1x1', category: 'system' },

  { id: 'gemini-web', label: 'Gemini', icon: 'gemini', color: 'indigo', actionType: 'builtin', actionValue: 'app-gemini-web', size: '1x1', category: 'ai' },
  { id: 'gemini-app', label: 'Gemini', badge: 'APP', icon: 'gemini', color: 'blue', actionType: 'builtin', actionValue: 'app-gemini-app', size: '1x1', category: 'ai' },
  { id: 'opencode', label: 'OpenCode', icon: 'opencode', color: 'cyan', actionType: 'builtin', actionValue: 'app-opencode', size: '1x1', category: 'ai' },
  { id: 'photoshop', label: 'Photoshop', badge: 'Ps', icon: 'photoshop', color: 'blue', actionType: 'builtin', actionValue: 'app-photoshop', size: '1x1', category: 'ai' },

  { id: 'tab-prev', label: 'Prev Tab', icon: 'tab-prev', color: 'cyan', actionType: 'builtin', actionValue: 'tab-prev', size: '1x1', category: 'system' },
  { id: 'tab-next', label: 'Next Tab', icon: 'tab-next', color: 'cyan', actionType: 'builtin', actionValue: 'tab-next', size: '1x1', category: 'system' },
  { id: 'screenshot', label: 'Screenshot', badge: '1x/2x', icon: 'screenshot', color: 'pink', actionType: 'builtin', actionValue: 'screenshot', size: '1x1', category: 'system' },
  { id: 'win-settings', label: 'Win System', icon: 'win-settings', color: 'violet', actionType: 'builtin', actionValue: 'win-settings', size: '1x1', category: 'system' },
];

const V2_DIAL = {
  mode: 'docked',
  dockSide: 'left',
  size: 176,
  opacity: 92,
  sensitivity: 1.0,
  floatX: 20,
  floatY: 72,
  rotateAction: 'volume',
  centerAction: 'media-play-pause',
  swipeUp: 'volume-up',
  swipeDown: 'volume-down',
  swipeLeft: 'seek-back-5',
  swipeRight: 'seek-fwd-5',
};

const V3_DIAL = {
  ...V2_DIAL,
  mode: 'floating',
  size: 164,
  opacity: 84,
  floatX: 18,
  floatY: 165,
};

const V32_DIAL = {
  ...V2_DIAL,
  mode: 'docked',
  dockSide: 'left',
  size: 192,
  opacity: 98,
  sensitivity: 1.0,
  rotateAction: 'volume',
  centerAction: 'media-play-pause',
  swipeUp: 'volume-up',
  swipeDown: 'volume-down',
  swipeLeft: 'seek-back-5',
  swipeRight: 'seek-fwd-5',
};

const DEFAULT_CORNER_BUTTONS = {
  topLeft: { color: 'red', action: 'toggle-drawer', label: 'MENU' },
  topRight: { color: 'green', action: 'toggle-favorites', label: 'FAV' },
  bottomLeft: { color: 'blue', action: 'toggle-timeline', label: 'TIME' },
  bottomRight: { color: 'pink', action: 'toggle-categories', label: 'CAT' },
};

const BUILTIN_VERSION_PROFILES = {
  'v2.0': {
    id: 'v2.0',
    name: 'v2.0 Classic',
    desc: 'Docked 3D dial + original 13-button layout with top header',
    layoutMode: 'classic-header',
    timelineStyle: 'under-grid',
    appSkin: 'obsidian',
    dialSkin: 'obsidian',
    portraitCols: 3,
    landscapeCols: 6,
    showTop3: true,
    dial: V2_DIAL,
    buttons: V2_BUTTONS,
  },
  'v3.0': {
    id: 'v3.0',
    name: 'v3.0 AI UI & Floating Dial',
    desc: 'Quantum Prism AI UI, floating drag-to-hide dial, Chrome profiles',
    layoutMode: 'classic-header',
    timelineStyle: 'under-grid',
    appSkin: 'ai-ui',
    dialSkin: 'ai-ui',
    portraitCols: 3,
    landscapeCols: 5,
    showTop3: true,
    dial: V3_DIAL,
    buttons: V3_BUTTONS,
  },
  'v3.2': {
    id: 'v3.2',
    name: 'v3.2 Zero-Header Corner Deck',
    desc: 'Edge-to-edge fullscreen, 4 color-coded Jog Dial corners, categories, Mic/Cam alerts & timeline',
    layoutMode: 'zero-header',
    timelineStyle: 'full-width',
    appSkin: 'ai-ui',
    dialSkin: 'ai-ui',
    portraitCols: 3,
    landscapeCols: 4,
    showTop3: false,
    dial: V32_DIAL,
    buttons: V32_BUTTONS,
  },
};

const DEFAULT_SETTINGS = {
  activeVersionProfile: 'v3.2',
  layoutMode: 'zero-header', // 'zero-header' | 'classic-header'
  timelineStyle: 'full-width', // 'full-width' | 'under-grid'
  awakeMinutes: 30, // default 30 min awake; touch resets
  dimAfterMinutes: 0, // 0 = off, or 10 = dim after 10 min with tap-to-wake
  appSkin: 'ai-ui',
  dialSkin: 'ai-ui',
  showTop3: false,
  portraitCols: 3,
  landscapeCols: 4,
  dial: V32_DIAL,
  cornerButtons: DEFAULT_CORNER_BUTTONS,
  bossKey: {
    openDecoys: true,
    decoyUrl1: 'https://news.ycombinator.com',
    decoyUrl2: 'https://docs.google.com',
  },
  hotkeys: {
    wispr: 'ctrl+win',
  },
  usageCounts: {
    'claude-approve': 8,
    'wispr': 6,
    'boss-key': 5,
  },
  buttons: V32_BUTTONS,
  versionProfiles: BUILTIN_VERSION_PROFILES,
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

    const mergedProfiles = {
      ...deepClone(BUILTIN_VERSION_PROFILES),
      ...(parsed.versionProfiles || {}),
    };

    // Non-destructive upgrade from v3.0 / v3.1 to v3.2: preserve prior layout automatically
    if (!parsed.cornerButtons && Array.isArray(parsed.buttons) && parsed.buttons.length > 0) {
      mergedProfiles['v3.1-my-saved'] = {
        id: 'v3.1-my-saved',
        name: 'My Saved v3.1 Layout',
        desc: 'Automatically preserved from your previous install',
        layoutMode: 'classic-header',
        timelineStyle: 'under-grid',
        appSkin: parsed.appSkin || 'ai-ui',
        dialSkin: parsed.dialSkin || 'ai-ui',
        portraitCols: parsed.portraitCols || 3,
        landscapeCols: parsed.landscapeCols || 5,
        showTop3: parsed.showTop3 !== false,
        dial: { ...V3_DIAL, ...(parsed.dial || {}) },
        buttons: parsed.buttons,
      };
      return saveSettings({
        ...deepClone(DEFAULT_SETTINGS),
        bossKey: { ...DEFAULT_SETTINGS.bossKey, ...(parsed.bossKey || {}) },
        hotkeys: { ...DEFAULT_SETTINGS.hotkeys, ...(parsed.hotkeys || {}) },
        versionProfiles: mergedProfiles,
      });
    }

    return {
      ...deepClone(DEFAULT_SETTINGS),
      ...parsed,
      dial: { ...DEFAULT_SETTINGS.dial, ...(parsed.dial || {}) },
      cornerButtons: {
        topLeft: { ...DEFAULT_CORNER_BUTTONS.topLeft, ...(parsed.cornerButtons?.topLeft || {}) },
        topRight: { ...DEFAULT_CORNER_BUTTONS.topRight, ...(parsed.cornerButtons?.topRight || {}) },
        bottomLeft: { ...DEFAULT_CORNER_BUTTONS.bottomLeft, ...(parsed.cornerButtons?.bottomLeft || {}) },
        bottomRight: { ...DEFAULT_CORNER_BUTTONS.bottomRight, ...(parsed.cornerButtons?.bottomRight || {}) },
      },
      bossKey: { ...DEFAULT_SETTINGS.bossKey, ...(parsed.bossKey || {}) },
      hotkeys: { ...DEFAULT_SETTINGS.hotkeys, ...(parsed.hotkeys || {}) },
      usageCounts: { ...DEFAULT_SETTINGS.usageCounts, ...(parsed.usageCounts || {}) },
      buttons: Array.isArray(parsed.buttons) && parsed.buttons.length > 0 ? parsed.buttons : deepClone(V32_BUTTONS),
      versionProfiles: mergedProfiles,
    };
  } catch (err) {
    console.error('[Settings Load Error]', err.message);
    return deepClone(DEFAULT_SETTINGS);
  }
}

function saveSettings(nextSettings) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const existingProfiles = {
    ...deepClone(BUILTIN_VERSION_PROFILES),
    ...(nextSettings.versionProfiles || {}),
  };
  const merged = {
    ...deepClone(DEFAULT_SETTINGS),
    ...nextSettings,
    dial: { ...DEFAULT_SETTINGS.dial, ...(nextSettings.dial || {}) },
    cornerButtons: {
      topLeft: { ...DEFAULT_CORNER_BUTTONS.topLeft, ...(nextSettings.cornerButtons?.topLeft || {}) },
      topRight: { ...DEFAULT_CORNER_BUTTONS.topRight, ...(nextSettings.cornerButtons?.topRight || {}) },
      bottomLeft: { ...DEFAULT_CORNER_BUTTONS.bottomLeft, ...(nextSettings.cornerButtons?.bottomLeft || {}) },
      bottomRight: { ...DEFAULT_CORNER_BUTTONS.bottomRight, ...(nextSettings.cornerButtons?.bottomRight || {}) },
    },
    bossKey: { ...DEFAULT_SETTINGS.bossKey, ...(nextSettings.bossKey || {}) },
    hotkeys: { ...DEFAULT_SETTINGS.hotkeys, ...(nextSettings.hotkeys || {}) },
    versionProfiles: existingProfiles,
  };
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(merged, null, 2), 'utf8');
  return merged;
}

function resetSettings() {
  return saveSettings(deepClone(DEFAULT_SETTINGS));
}

module.exports = {
  DEFAULT_SETTINGS,
  DEFAULT_CORNER_BUTTONS,
  BUILTIN_VERSION_PROFILES,
  loadSettings,
  saveSettings,
  resetSettings,
};
