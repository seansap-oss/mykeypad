const fs = require('fs');
const { DATA_DIR, SETTINGS_FILE } = require('../config');

const V2_BUTTONS = [
  { id: 'wispr', label: 'Wispr Flow', icon: 'wispr', color: 'coral', actionType: 'builtin', actionValue: 'wispr-toggle', size: '2x1' },
  { id: 'hide-browsers', label: 'Hide Browsers', icon: 'hide-browser', color: 'rose', actionType: 'builtin', actionValue: 'hide-browsers', size: '2x1' },
  { id: 'vscode', label: 'VS Code', icon: 'vscode', color: 'blue', actionType: 'builtin', actionValue: 'app-vscode', size: '1x1' },
  { id: 'chatgpt', label: 'ChatGPT', icon: 'chatgpt', color: 'emerald', actionType: 'builtin', actionValue: 'app-chatgpt', size: '1x1' },
  { id: 'antigravity', label: 'Antigravity', icon: 'antigravity', color: 'purple', actionType: 'builtin', actionValue: 'app-antigravity', size: '1x1' },
  { id: 'gemini', label: 'Gemini', icon: 'gemini', color: 'indigo', actionType: 'builtin', actionValue: 'app-gemini-web', size: '1x1' },
  { id: 'terminal', label: 'Terminal', icon: 'terminal', color: 'amber', actionType: 'builtin', actionValue: 'app-terminal', size: '1x1' },
  { id: 'tab-prev', label: 'Prev Tab', icon: 'tab-prev', color: 'cyan', actionType: 'builtin', actionValue: 'tab-prev', size: '1x1' },
  { id: 'tab-next', label: 'Next Tab', icon: 'tab-next', color: 'cyan', actionType: 'builtin', actionValue: 'tab-next', size: '1x1' },
  { id: 'show-browsers', label: 'Show Browsers', icon: 'show-browser', color: 'teal', actionType: 'builtin', actionValue: 'show-browsers', size: '1x1' },
  { id: 'screenshot', label: 'Screenshot 1x/2x', icon: 'screenshot', color: 'pink', actionType: 'builtin', actionValue: 'screenshot', size: '1x1' },
  { id: 'mic-mute', label: 'Mic Mute', icon: 'mic-mute', color: 'orange', actionType: 'builtin', actionValue: 'mic-mute', size: '1x1' },
  { id: 'lock-pc', label: 'Lock PC', icon: 'lock', color: 'violet', actionType: 'builtin', actionValue: 'lock-pc', size: '1x1', confirm: true },
];

const V3_BUTTONS = [
  { id: 'gemini-web', label: 'Gemini', icon: 'gemini', color: 'indigo', actionType: 'builtin', actionValue: 'app-gemini-web', size: '1x1' },
  { id: 'gemini-app', label: 'Gemini', badge: 'APP', icon: 'gemini', color: 'blue', actionType: 'builtin', actionValue: 'app-gemini-app', size: '1x1' },
  { id: 'chatgpt-web', label: 'ChatGPT', icon: 'chatgpt', color: 'emerald', actionType: 'builtin', actionValue: 'app-chatgpt', size: '1x1' },
  { id: 'codex-app', label: 'Codex', badge: 'APP', icon: 'codex', color: 'teal', actionType: 'builtin', actionValue: 'app-codex-app', size: '1x1' },
  { id: 'ai-studio', label: 'AI Studio', icon: 'aistudio', color: 'cyan', actionType: 'builtin', actionValue: 'app-aistudio', size: '1x1' },
  { id: 'google-flow', label: 'Google Flow', icon: 'flow', color: 'purple', actionType: 'builtin', actionValue: 'app-google-flow', size: '1x1' },
  { id: 'chrome-s', label: 'Chrome', badge: 'S', icon: 'chrome', color: 'blue', actionType: 'chrome-profile', actionValue: 'Default', size: '1x1' },
  { id: 'chrome-a', label: 'Chrome', badge: 'A', icon: 'chrome', color: 'amber', actionType: 'chrome-profile', actionValue: 'Profile 1', size: '1x1' },
  { id: 'vscode', label: 'VS Code', icon: 'vscode', color: 'blue', actionType: 'builtin', actionValue: 'app-vscode', size: '1x1' },
  { id: 'antigravity', label: 'Antigravity', icon: 'antigravity', color: 'violet', actionType: 'builtin', actionValue: 'app-antigravity', size: '1x1' },
  { id: 'wispr', label: 'Wispr Flow', icon: 'wispr', color: 'coral', actionType: 'builtin', actionValue: 'wispr-toggle', size: '1x1' },
  { id: 'terminal', label: 'Terminal', icon: 'terminal', color: 'amber', actionType: 'builtin', actionValue: 'app-terminal', size: '1x1' },
  { id: 'key-esc', label: 'Esc', icon: 'escape', color: 'indigo', actionType: 'builtin', actionValue: 'key-escape', size: '1x1' },
  { id: 'tab-prev', label: 'Prev Tab', icon: 'tab-prev', color: 'cyan', actionType: 'builtin', actionValue: 'tab-prev', size: '1x1' },
  { id: 'tab-next', label: 'Next Tab', icon: 'tab-next', color: 'cyan', actionType: 'builtin', actionValue: 'tab-next', size: '1x1' },
  { id: 'hide-browsers', label: 'Hide Browsers', icon: 'hide-browser', color: 'rose', actionType: 'builtin', actionValue: 'hide-browsers', size: '1x1' },
  { id: 'show-browsers', label: 'Show Browsers', icon: 'show-browser', color: 'teal', actionType: 'builtin', actionValue: 'show-browsers', size: '1x1' },
  { id: 'screenshot', label: 'Screenshot 1x/2x', icon: 'screenshot', color: 'pink', actionType: 'builtin', actionValue: 'screenshot', size: '1x1' },
  { id: 'lock-pc', label: 'Lock PC', icon: 'lock', color: 'violet', actionType: 'builtin', actionValue: 'lock-pc', size: '1x1', confirm: true },
  { id: 'kill-app', label: 'Kill App', icon: 'skull', color: 'red', actionType: 'builtin', actionValue: 'kill-active', size: '1x1', confirm: true },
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
  swipeUp: 'media-next',
  swipeDown: 'volume-mute',
  swipeLeft: 'tab-prev',
  swipeRight: 'tab-next',
};

const V3_DIAL = {
  ...V2_DIAL,
  mode: 'floating',
  size: 164,
  opacity: 84,
  floatX: 18,
  floatY: 165,
};

const BUILTIN_VERSION_PROFILES = {
  'v2.0': {
    id: 'v2.0',
    name: 'v2.0 Classic',
    desc: 'Docked 3D dial + original 13-button layout',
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
    name: 'v3.0 AI UI & Profiles',
    desc: 'Quantum Prism AI UI, floating drag-to-hide dial, real logos & Chrome profiles',
    appSkin: 'ai-ui',
    dialSkin: 'ai-ui',
    portraitCols: 3,
    landscapeCols: 5,
    showTop3: true,
    dial: V3_DIAL,
    buttons: V3_BUTTONS,
  },
};

const DEFAULT_SETTINGS = {
  activeVersionProfile: 'v3.0',
  appSkin: 'ai-ui',
  dialSkin: 'ai-ui',
  showTop3: true,
  portraitCols: 3,
  landscapeCols: 5,
  dial: V3_DIAL,
  bossKey: {
    openDecoys: true,
    decoyUrl1: 'https://news.ycombinator.com',
    decoyUrl2: 'https://docs.google.com',
  },
  hotkeys: {
    wispr: 'ctrl+win',
  },
  usageCounts: {
    'wispr': 6,
    'hide-browsers': 5,
    'gemini-app': 4,
  },
  buttons: V3_BUTTONS,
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

    // Non-destructive upgrade from v2: preserve user's existing v2 layout under v2.0-saved
    const mergedProfiles = {
      ...deepClone(BUILTIN_VERSION_PROFILES),
      ...(parsed.versionProfiles || {}),
    };

    if (!parsed.versionProfiles && Array.isArray(parsed.buttons) && parsed.buttons.length > 0) {
      mergedProfiles['v2.0-my-saved'] = {
        id: 'v2.0-my-saved',
        name: 'My Saved v2.0 Layout',
        desc: 'Automatically preserved from your v2.0 install',
        appSkin: parsed.appSkin || 'obsidian',
        dialSkin: parsed.dialSkin || 'obsidian',
        portraitCols: parsed.portraitCols || 3,
        landscapeCols: parsed.landscapeCols || 6,
        showTop3: parsed.showTop3 !== false,
        dial: { ...V2_DIAL, ...(parsed.dial || {}) },
        buttons: parsed.buttons,
      };
      // Start fresh on v3.0 while keeping their v2.0 intact in Version Profiles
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
      bossKey: { ...DEFAULT_SETTINGS.bossKey, ...(parsed.bossKey || {}) },
      hotkeys: { ...DEFAULT_SETTINGS.hotkeys, ...(parsed.hotkeys || {}) },
      usageCounts: { ...DEFAULT_SETTINGS.usageCounts, ...(parsed.usageCounts || {}) },
      buttons: Array.isArray(parsed.buttons) && parsed.buttons.length > 0 ? parsed.buttons : deepClone(V3_BUTTONS),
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
  BUILTIN_VERSION_PROFILES,
  loadSettings,
  saveSettings,
  resetSettings,
};
