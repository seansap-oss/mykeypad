(() => {
  const ENDPOINT = 'http://127.0.0.1:4040/api/media/state';

  function findActiveMedia() {
    const media = Array.from(document.querySelectorAll('video, audio')).filter(
      (el) => Number.isFinite(el.duration) && el.duration > 0
    );
    if (!media.length) return null;
    const playing = media.find((el) => !el.paused);
    return playing || media[0];
  }

  function detectSource() {
    const host = window.location.hostname;
    if (host.includes('youtube.com')) return 'YouTube';
    if (host.includes('whatsapp.com')) return 'WhatsApp';
    return host;
  }

  function applyCommand(el, cmd) {
    if (!el || !cmd) return;
    if (cmd.type === 'seekTo' && typeof cmd.time === 'number') {
      el.currentTime = Math.max(0, Math.min(el.duration || cmd.time, cmd.time));
    } else if (cmd.type === 'seekBy' && typeof cmd.delta === 'number') {
      el.currentTime = Math.max(0, Math.min(el.duration || 99999, el.currentTime + cmd.delta));
    }
  }

  async function syncTick() {
    if (document.visibilityState === 'hidden') return;
    const el = findActiveMedia();
    if (!el) return;

    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: detectSource(),
          title: document.title.replace(/ - YouTube$/, ''),
          currentTime: el.currentTime || 0,
          duration: el.duration || 0,
          paused: el.paused,
        }),
      });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.commands)) {
        for (const cmd of data.commands) applyCommand(el, cmd);
      }
    } catch {
      // My Keypad daemon not running; stay silent
    }
  }

  setInterval(syncTick, 650);
})();
