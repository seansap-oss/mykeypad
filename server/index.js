const http = require('http');
const path = require('path');
const fs = require('fs');
const express = require('express');
const { PORT, HOST, getLocalIPs } = require('./config');
const apiRouter = require('./routes/api');
const wsHub = require('./services/wsHub');

const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '256kb' }));

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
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
    res
      .status(200)
      .send('My Keypad server is running. Run "npm run setup" to build the phone PWA.');
  });
}

const server = http.createServer(app);
wsHub.attach(server);

server.listen(PORT, HOST, () => {
  const ips = getLocalIPs();
  console.log('');
  console.log('==================================================');
  console.log('  My Keypad Host Daemon is LIVE');
  console.log('==================================================');
  console.log(`  Local PC:   http://127.0.0.1:${PORT}`);
  if (ips.length > 0) {
    for (const ip of ips) {
      console.log(`  Phone URL:  http://${ip.address}:${PORT}  (${ip.name})`);
    }
  } else {
    console.log(`  Phone URL:  http://<YOUR-PC-IP>:${PORT}`);
  }
  console.log('==================================================');
  console.log('');
});
