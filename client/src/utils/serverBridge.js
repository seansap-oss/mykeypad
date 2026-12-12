const STORAGE_KEY = 'mykeypad_server_url';

export const PRESET_URLS = [
  { id: 'usb', label: 'USB Cable (Charging)', url: 'http://localhost:4040' },
  { id: 'hotspot', label: 'PC Hotspot (Fixed IP)', url: 'http://192.168.137.1:4040' },
];

export function isEmbeddedApp() {
  const proto = window.location.protocol;
  const host = window.location.hostname;
  return proto === 'capacitor:' || proto === 'file:' || (host === 'localhost' && window.location.port !== '4040' && window.location.port !== '5173');
}

export function getSavedServerUrl() {
  try {
    return localStorage.getItem(STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setSavedServerUrl(url) {
  try {
    const clean = String(url || '').trim().replace(/\/+$/, '');
    if (clean) localStorage.setItem(STORAGE_KEY, clean);
    else localStorage.removeItem(STORAGE_KEY);
    return clean;
  } catch {
    return '';
  }
}

async function probeUrl(baseUrl, timeoutMs = 1500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${baseUrl}/api/health`, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return false;
    const data = await res.json();
    return Boolean(data && data.app === 'My Keypad');
  } catch {
    clearTimeout(timer);
    return false;
  }
}

export async function discoverServerBase() {
  if (!isEmbeddedApp()) {
    return ''; // Same-origin when served by Express on port 4040 or Vite dev proxy
  }

  const saved = getSavedServerUrl();
  const candidates = [];
  if (saved) candidates.push(saved);
  candidates.push('http://192.168.137.1:4040');
  candidates.push('http://localhost:4040');

  const unique = [...new Set(candidates)];
  for (const url of unique) {
    if (await probeUrl(url, 1400)) {
      setSavedServerUrl(url);
      return url;
    }
  }
  return null;
}

export function toApiUrl(base, path) {
  return base ? `${base}${path}` : path;
}

export function toWsUrl(base) {
  if (!base) {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${window.location.host}/ws`;
  }
  return `${base.replace(/^http/i, 'ws')}/ws`;
}
