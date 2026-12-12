// Local media state bridge between Chrome Extension (YouTube / WhatsApp Web) and My Keypad phone UI
const wsHub = require('./wsHub');

let mediaState = {
  connected: false,
  source: 'PC Media',
  title: 'No browser video detected (load chrome-extension for live sync)',
  currentTime: 0,
  duration: 0,
  paused: true,
  updatedAt: 0,
};

const pendingCommands = [];

function updateMediaState(payload = {}) {
  mediaState = {
    connected: true,
    source: String(payload.source || 'Browser'),
    title: String(payload.title || 'Active Video'),
    currentTime: Math.max(0, Number(payload.currentTime) || 0),
    duration: Math.max(0, Number(payload.duration) || 0),
    paused: Boolean(payload.paused),
    updatedAt: Date.now(),
  };
  wsHub.broadcast({ type: 'media:state', payload: getMediaState() });
  return mediaState;
}

function getMediaState() {
  const fresh = Date.now() - mediaState.updatedAt < 8000;
  return {
    ...mediaState,
    connected: fresh && mediaState.updatedAt > 0,
  };
}

function queueCommand(cmd) {
  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    ...cmd,
    createdAt: Date.now(),
  };
  pendingCommands.push(entry);
  if (pendingCommands.length > 20) pendingCommands.shift();

  // Optimistically update local position so the phone slider feels instant
  if (cmd.type === 'seekTo' && typeof cmd.time === 'number') {
    mediaState.currentTime = Math.max(0, Math.min(mediaState.duration || 99999, cmd.time));
    wsHub.broadcast({ type: 'media:state', payload: getMediaState() });
  } else if (cmd.type === 'seekBy' && typeof cmd.delta === 'number') {
    mediaState.currentTime = Math.max(0, Math.min(mediaState.duration || 99999, mediaState.currentTime + cmd.delta));
    wsHub.broadcast({ type: 'media:state', payload: getMediaState() });
  }

  return entry;
}

function drainCommands() {
  const cutoff = Date.now() - 10000;
  const fresh = pendingCommands.filter((c) => c.createdAt >= cutoff);
  pendingCommands.length = 0;
  return fresh;
}

module.exports = {
  updateMediaState,
  getMediaState,
  queueCommand,
  drainCommands,
};
