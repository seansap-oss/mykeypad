#!/usr/bin/env node
const http = require('http');

const eventMode = process.argv[2] || 'permission';
const chunks = [];

process.stdin.on('data', (chunk) => chunks.push(chunk));
process.stdin.on('end', () => {
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  let payload = {};
  try {
    payload = raw ? JSON.parse(raw) : {};
  } catch {
    payload = {};
  }

  const endpoint = eventMode === 'stop' ? '/api/claude-done' : '/api/claude-hook';
  const body = JSON.stringify(
    eventMode === 'stop'
      ? { summary: 'Claude Code finished its response' }
      : payload
  );

  const req = http.request(
    {
      hostname: '127.0.0.1',
      port: Number(process.env.MYKEYPAD_PORT) || 4040,
      path: endpoint,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
      },
      timeout: eventMode === 'stop' ? 3000 : 125000,
    },
    (res) => {
      const resChunks = [];
      res.on('data', (c) => resChunks.push(c));
      res.on('end', () => {
        const out = Buffer.concat(resChunks).toString('utf8').trim();
        if (eventMode !== 'stop' && out && out !== '{}') {
          process.stdout.write(out);
        }
        process.exit(0);
      });
    }
  );

  req.on('error', () => process.exit(0));
  req.on('timeout', () => {
    req.destroy();
    process.exit(0);
  });

  req.write(body);
  req.end();
});
