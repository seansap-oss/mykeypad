const express = require('express');
const os = require('os');
const crypto = require('crypto');
const claudeHookService = require('../services/claudeHookService');
const { executeAction, ALLOWED_ACTIONS } = require('../services/osControl');
const wsHub = require('../services/wsHub');
const { PIN } = require('../config');

const router = express.Router();

function requirePinIfConfigured(req, res, next) {
  if (!PIN) return next();
  const provided = req.headers['x-mykeypad-pin'] || req.query.pin || '';
  if (provided === PIN) return next();
  return res.status(401).json({
    code: 'UNAUTHORIZED',
    message: 'Invalid or missing My Keypad PIN.',
    requestId: crypto.randomUUID(),
  });
}

router.get('/health', (req, res) => {
  res.json({
    ok: true,
    app: 'My Keypad',
    hostname: os.hostname(),
    platform: os.platform(),
    connectedPhones: wsHub.clientCount(),
    pendingApprovals: claudeHookService.listPending().length,
    pinRequired: Boolean(PIN),
  });
});

router.get('/state', requirePinIfConfigured, (req, res) => {
  res.json({
    hostname: os.hostname(),
    connectedPhones: wsHub.clientCount(),
    pending: claudeHookService.listPending(),
    history: claudeHookService.getHistory(),
  });
});

router.post('/os/:action', requirePinIfConfigured, async (req, res) => {
  const { action } = req.params;
  if (!ALLOWED_ACTIONS.includes(action)) {
    return res.status(400).json({
      code: 'INVALID_ACTION',
      message: `Action "${action}" is not allowed.`,
      requestId: crypto.randomUUID(),
    });
  }

  try {
    const result = await executeAction(action);
    wsHub.broadcast({ type: 'os:executed', payload: result });
    res.json(result);
  } catch (err) {
    console.error('[OS Action Error]', err);
    res.status(err.statusCode || 500).json({
      code: 'OS_ACTION_FAILED',
      message: err.message || 'Failed to execute OS action.',
      requestId: crypto.randomUUID(),
    });
  }
});

router.post('/claude-hook', async (req, res) => {
  try {
    const payload = req.body && typeof req.body === 'object' ? req.body : {};
    const result = await claudeHookService.createApprovalRequest(payload);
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

  res.json({ ok: true, message: 'Test approval sent to connected phone(s).' });
});

router.post('/claude-decide', requirePinIfConfigured, (req, res) => {
  const { id, decision, reason } = req.body || {};
  if (!id || !['allow', 'deny'].includes(decision)) {
    return res.status(400).json({
      code: 'INVALID_DECISION',
      message: 'Body must include id and decision ("allow" or "deny").',
      requestId: crypto.randomUUID(),
    });
  }

  const result = claudeHookService.decide(id, decision, reason);
  if (!result.found) {
    return res.status(404).json({
      code: 'NOT_FOUND',
      message: 'Approval request expired or already resolved.',
      requestId: crypto.randomUUID(),
    });
  }

  res.json({ ok: true, ...result });
});

router.post('/claude-done', (req, res) => {
  const summary = (req.body && req.body.summary) || 'Claude Code finished its task';
  claudeHookService.notifyDone(summary);
  res.json({ ok: true });
});

module.exports = router;
