const http = require('http');
const path = require('path');
const fs = require('fs');
const express = require('express');
const { PORT, HOST, getLocalIPs } = require('./config');
const apiRouter = require('./routes/api');
const wsHub = require('./services/wsHub');
const osControl = require('./services/osControl');

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '512kb' }));

app.use((req, res, next) => {
  const origin = req.headers.origin || '*';
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,x-mykeypad-pin');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.use('/api', apiRouter);

const distDir = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res.status(200).send('My Keypad v3.2.0 server is running. Run "npm run setup" to build the phone UI.');
  });
}

const server = http.createServer(app);
wsHub.attach(server);

let lastSentWindow = '';
let lastPrivacyKey = '';

setInterval(async () => {
  if (wsHub.clientCount() === 0) return;
  const active = await osControl.getActiveWindow();
  if (active && active !== lastSentWindow) {
    lastSentWindow = active;
    wsHub.broadcast({ type: 'pc:activeWindow', payload: { activeWindow: active } });
  }
}, 2000);

setInterval(async () => {
  if (wsHub.clientCount() === 0) return;
  const privacy = await osControl.getPrivacyStatus();
  const key = `${privacy.micActive}|${privacy.micApp}|${privacy.camActive}|${privacy.camApp}`;
  if (key !== lastPrivacyKey) {
    lastPrivacyKey = key;
    wsHub.broadcast({ type: 'pc:privacy', payload: privacy });
  }
}, 2500);

server.listen(PORT, HOST, () => {
  const ips = getLocalIPs();
  console.log('');
  console.log('==================================================');
  console.log('  My Keypad v3.2.0 Host Daemon is LIVE');
  console.log('==================================================');
  console.log(`  Local PC:   http://127.0.0.1:${PORT}`);
  for (const ip of ips) {
    console.log(`  Phone URL:  http://${ip.address}:${PORT}  (${ip.name})`);
  }
  console.log('==================================================');
  console.log('');
});
