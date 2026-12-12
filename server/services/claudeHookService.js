const crypto = require('crypto');
const wsHub = require('./wsHub');
const { HOOK_TIMEOUT_MS } = require('../config');

class ClaudeHookService {
  constructor() {
    this.pending = new Map();
    this.history = [];
  }

  listPending() {
    return Array.from(this.pending.values()).map((item) => ({
      id: item.id,
      toolName: item.toolName,
      commandPreview: item.commandPreview,
      cwd: item.cwd,
      createdAt: item.createdAt,
      isTest: item.isTest,
    }));
  }

  getHistory() {
    return this.history.slice(0, 20);
  }

  extractPreview(payload) {
    const toolName = payload.tool_name || payload.toolName || 'Tool';
    const input = payload.tool_input || payload.toolInput || {};
    let commandPreview = '';

    if (typeof input.command === 'string') {
      commandPreview = input.command;
    } else if (typeof input.file_path === 'string') {
      commandPreview = input.file_path;
    } else if (typeof input.path === 'string') {
      commandPreview = input.path;
    } else if (Object.keys(input).length > 0) {
      commandPreview = JSON.stringify(input).slice(0, 220);
    } else {
      commandPreview = `${toolName} requested permission`;
    }

    return {
      toolName,
      commandPreview,
      cwd: payload.cwd || '',
      hookEventName: payload.hook_event_name || 'PermissionRequest',
    };
  }

  createApprovalRequest(payload, { isTest = false } = {}) {
    const id = crypto.randomUUID();
    const info = this.extractPreview(payload);
    const createdAt = new Date().toISOString();

    return new Promise((resolve) => {
      const timeoutMs = isTest ? 45000 : HOOK_TIMEOUT_MS;
      const timer = setTimeout(() => {
        if (!this.pending.has(id)) return;
        this.pending.delete(id);
        this.recordHistory({
          id,
          toolName: info.toolName,
          commandPreview: info.commandPreview,
          decision: 'timeout',
          createdAt,
        });
        wsHub.broadcast({ type: 'hook:resolved', payload: { id, decision: 'timeout' } });
        resolve({ decision: 'timeout', hookResponse: {} });
      }, timeoutMs);

      const entry = {
        id,
        ...info,
        createdAt,
        isTest,
        resolve,
        timer,
      };

      this.pending.set(id, entry);

      wsHub.broadcast({
        type: 'hook:pending',
        payload: {
          id,
          toolName: info.toolName,
          commandPreview: info.commandPreview,
          cwd: info.cwd,
          createdAt,
          isTest,
        },
      });
    });
  }

  decide(id, decision, reason = '') {
    const entry = this.pending.get(id);
    if (!entry) {
      return { found: false };
    }

    clearTimeout(entry.timer);
    this.pending.delete(id);

    const normalized = decision === 'allow' ? 'allow' : 'deny';
    this.recordHistory({
      id,
      toolName: entry.toolName,
      commandPreview: entry.commandPreview,
      decision: normalized,
      createdAt: entry.createdAt,
    });

    wsHub.broadcast({
      type: 'hook:resolved',
      payload: { id, decision: normalized },
    });

    let hookResponse = {};
    if (entry.hookEventName === 'PreToolUse') {
      hookResponse = {
        hookSpecificOutput: {
          hookEventName: 'PreToolUse',
          permissionDecision: normalized,
          permissionDecisionReason:
            reason || (normalized === 'allow' ? 'Approved from My Keypad' : 'Denied from My Keypad'),
        },
      };
    } else {
      hookResponse = {
        hookSpecificOutput: {
          hookEventName: 'PermissionRequest',
          decision:
            normalized === 'allow'
              ? { behavior: 'allow' }
              : {
                  behavior: 'deny',
                  message: reason || 'Denied from My Keypad',
                },
        },
      };
    }

    entry.resolve({ decision: normalized, hookResponse });
    return { found: true, decision: normalized };
  }

  notifyDone(summary = 'Claude Code finished its task') {
    wsHub.broadcast({
      type: 'claude:done',
      payload: {
        summary,
        timestamp: new Date().toISOString(),
      },
    });
  }

  recordHistory(item) {
    this.history.unshift(item);
    if (this.history.length > 25) {
      this.history.length = 25;
    }
  }
}

module.exports = new ClaudeHookService();
