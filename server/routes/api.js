const express = require('express');
const os = require('os');
const crypto = require('crypto');
const settingsRepo = require('../repos/settingsRepo');
const claudeHookService = require('../services/claudeHookService');
const osControl = require('../services/osControl');
const mediaBridge = require('../services/mediaBridge');
const wsHub = require('../services/wsHub');
const { PIN } = require('../config');

const router = express.Router();

function requirePinIfConfigured(req, res, next) {
  if (!PIN) return next();
  const provided = req.headers['x-mykeypad-pin'] || req.query.pin || '';
  if (provided === PIN) return next();
  return res.status(401).json({ code: 'UNAUTHORIZED', message: 'Invalid PIN.', requestId: crypto.randomUUID() });
}

router.get('/health', (req, res) => {
  res.json({
    ok: true,
    app: 'My Keypad',
    version: '3.2.1',
    hostname: os.hostname(),
    platform: os.platform(),
    connectedPhones: wsHub.clientCount(),
    pendingApprovals: claudeHookService.listPending().length,
  });
});

router.get('/state', requirePinIfConfigured, async (req, res) => {
  const settings = settingsRepo.loadSettings();
  const activeWindow = await osControl.getActiveWindow();
  res.json({
    version: '3.2.1',
    hostname: os.hostname(),
    activeWindow,
    volume: osControl.getVolume(),
    privacy: osControl.getLastPrivacy(),
    media: mediaBridge.getMediaState(),
    connectedPhones: wsHub.clientCount(),
    pending: claudeHookService.listPending(),
    settings,
  });
});

router.put('/settings', requirePinIfConfigured, (req, res) => {
  try {
    const saved = settingsRepo.saveSettings(req.body || {});
    wsHub.broadcast({ type: 'settings:updated', payload: saved });
    res.json({ ok: true, settings: saved });
  } catch (err) {
    res.status(400).json({ code: 'SETTINGS_ERROR', message: err.message, requestId: crypto.randomUUID() });
  }
});

router.post('/settings/reset', requirePinIfConfigured, (req, res) => {
  const saved = settingsRepo.resetSettings();
  wsHub.broadcast({ type: 'settings:updated', payload: saved });
  res.json({ ok: true, settings: saved });
});

router.post('/os/volume', requirePinIfConfigured, async (req, res) => {
  try {
    const result = await osControl.setVolume(req.body?.volume);
    wsHub.broadcast({ type: 'volume:updated', payload: { volume: result.volume } });
    res.json(result);
  } catch (err) {
    res.status(500).json({ code: 'VOLUME_ERROR', message: err.message, requestId: crypto.randomUUID() });
  }
});

router.post('/os/action', requirePinIfConfigured, async (req, res) => {
  const { buttonId, actionType = 'builtin', actionValue } = req.body || {};
  if (!actionValue) {
    return res.status(400).json({ code: 'MISSING_ACTION', message: 'actionValue is required', requestId: crypto.randomUUID() });
  }
  try {
    // Quick Claude Approve button: resolves pending Claude hook if present, else sends Enter key
    if (actionType === 'builtin' && actionValue === 'claude-approve-quick') {
      const pending = claudeHookService.listPending();
      if (pending.length > 0) {
        claudeHookService.decide(pending[0].id, 'allow');
        return res.json({ ok: true, action: actionValue, detail: `Approved Claude (${pending[0].toolName})` });
      }
      const fallback = await osControl.executeBuiltinAction('key-enter');
      return res.json({ ...fallback, detail: 'Sent Quick Approve (Enter)' });
    }

    const result = await osControl.executeCustomAction({ actionType, actionValue });
    if (buttonId) {
      const s = settingsRepo.loadSettings();
      s.usageCounts[buttonId] = (s.usageCounts[buttonId] || 0) + 1;
      const saved = settingsRepo.saveSettings(s);
      wsHub.broadcast({ type: 'usage:updated', payload: saved.usageCounts });
    }
    res.json(result);
  } catch (err) {
    console.error('[OS Action Error]', err);
    res.status(err.statusCode || 500).json({
      code: 'OS_ACTION_FAILED',
      message: err.message || 'Failed to execute action.',
      requestId: crypto.randomUUID(),
    });
  }
});

// --- Local Chrome Extension Media Bridge (YouTube & WhatsApp Web) ---
router.post('/media/state', (req, res) => {
  const state = mediaBridge.updateMediaState(req.body || {});
  const commands = mediaBridge.drainCommands();
  res.json({ ok: true, state, commands });
});

router.get('/media/state', requirePinIfConfigured, (req, res) => {
  res.json({ ok: true, media: mediaBridge.getMediaState() });
});

router.post('/media/seek', requirePinIfConfigured, async (req, res) => {
  const { time, delta } = req.body || {};
  const media = mediaBridge.getMediaState();

  if (typeof time === 'number') {
    mediaBridge.queueCommand({ type: 'seekTo', time });
    return res.json({ ok: true, mode: media.connected ? 'extension' : 'queued', time });
  }
  if (typeof delta === 'number') {
    if (media.connected) {
      mediaBridge.queueCommand({ type: 'seekBy', delta });
      return res.json({ ok: true, mode: 'extension', delta, detail: `${delta > 0 ? '+' : ''}${delta}s` });
    }
    // Fallback to OS keyboard seek keys if Chrome extension isn't active
    let act = delta > 0 ? 'seek-fwd-5' : 'seek-back-5';
    if (Math.abs(delta) >= 10) act = delta > 0 ? 'seek-fwd-10' : 'seek-back-10';
    else if (Math.abs(delta) >= 7) act = delta > 0 ? 'seek-fwd-7' : 'seek-back-7';
    const result = await osControl.executeBuiltinAction(act);
    return res.json({ ...result, mode: 'keyboard', delta });
  }
  res.status(400).json({ code: 'INVALID_SEEK', message: 'time or delta required' });
});

// --- Claude Code Hooks ---
router.post('/claude-hook', async (req, res) => {
  try {
    const result = await claudeHookService.createApprovalRequest(req.body || {});
    return res.status(200).json(result.hookResponse);
  } catch (err) {
    console.error('[Claude Hook Error]', err);
    return res.status(200).json({});
  }
});

router.post('/claude-test', requirePinIfConfigured, (req, res) => {
  claudeHookService
    .createApprovalRequest(
      {
        hook_event_name: 'PermissionRequest',
        tool_name: 'Bash',
        cwd: process.cwd(),
        tool_input: { command: 'npm run build && git status' },
      },
      { isTest: true }
    )
    .catch(() => {});
  res.json({ ok: true });
});

router.post('/claude-decide', requirePinIfConfigured, (req, res) => {
  const { id, decision, reason } = req.body || {};
  if (!id || !['allow', 'deny'].includes(decision)) {
    return res.status(400).json({ code: 'INVALID_DECISION', message: 'id and allow/deny required', requestId: crypto.randomUUID() });
  }
  const result = claudeHookService.decide(id, decision, reason);
  if (!result.found) return res.status(404).json({ code: 'NOT_FOUND', message: 'Expired or resolved', requestId: crypto.randomUUID() });
  res.json({ ok: true, ...result });
});

router.post('/claude-done', (req, res) => {
  claudeHookService.notifyDone(req.body?.summary || 'Claude Code finished its task');
  res.json({ ok: true });
});

module.exports = router;
