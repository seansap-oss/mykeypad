const os = require('os');
const path = require('path');

const PORT = Number(process.env.PORT) || 4040;
const HOST = process.env.HOST || '0.0.0.0';
const HOOK_TIMEOUT_MS = Number(process.env.HOOK_TIMEOUT_MS) || 120000;
const PIN = (process.env.MYKEYPAD_PIN || '').trim();
const DATA_DIR = path.join(__dirname, '..', 'data');
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');

function getLocalIPs() {
  const interfaces = os.networkInterfaces();
  const ips = [];
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] || []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        ips.push({ name, address: iface.address });
      }
    }
  }
  return ips;
}

module.exports = {
  PORT,
  HOST,
  HOOK_TIMEOUT_MS,
  PIN,
  DATA_DIR,
  SETTINGS_FILE,
  getLocalIPs,
};
