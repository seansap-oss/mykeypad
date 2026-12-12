import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Wifi,
  WifiOff,
  Settings,
  Sun,
  Moon,
  ShieldCheck,
  ShieldX,
  Plus,
  Move,
  RefreshCw,
  Usb,
  Radio,
  Mic,
  Video,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { APP_SKINS, getTileClasses } from './skins';
import BrandIcon from './components/BrandIcon';
import JogDial from './components/JogDial';
import MediaTimeline from './components/MediaTimeline';
import SettingsModal from './components/SettingsModal';
import {
  discoverServerBase,
  getSavedServerUrl,
  isEmbeddedApp,
  PRESET_URLS,
  setSavedServerUrl,
  toApiUrl,
  toWsUrl,
} from './utils/serverBridge';

const SIZE_CLASSES = {
  '1x1': 'col-span-1 row-span-1',
  '2x1': 'col-span-2 row-span-1',
  '1x2': 'col-span-1 row-span-2',
  '2x2': 'col-span-2 row-span-2',
};

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'media', label: 'Media' },
  { id: 'ai', label: 'AI & Agents' },
  { id: 'coding', label: 'Coding' },
  { id: 'system', label: 'Apps & System' },
];

export default function App() {
  const [serverBase, setServerBase] = useState(() => (isEmbeddedApp() ? null : ''));
  const [searching, setSearching] = useState(() => isEmbeddedApp());
  const [manualUrl, setManualUrl] = useState(() => getSavedServerUrl() || 'http://192.168.137.1:4040');

  const [wsConnected, setWsConnected] = useState(false);
  const [activeWindow, setActiveWindow] = useState('PC');
  const [volume, setVolume] = useState(68);
  const [isPlaying, setIsPlaying] = useState(false);
  const [wisprRecording, setWisprRecording] = useState(false);
  const [privacy, setPrivacy] = useState({ micActive: false, micApp: '', camActive: false, camApp: '' });
  const [media, setMedia] = useState({ connected: false, source: 'PC Seek', title: '', currentTime: 0, duration: 0, paused: true });

  const [settings, setSettings] = useState(null);
  const [pendingList, setPendingList] = useState([]);
  const [toast, setToast] = useState('');
  const [confirmId, setConfirmId] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // v3.2 Toggleable Panels (controlled by the 4 color-coded Jog Dial corners)
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [timelineOpen, setTimelineOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');

  // Screen Wake / Dim-to-Wake State
  const [isDimmed, setIsDimmed] = useState(false);
  const [viewport, setViewport] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));

  const volThrottleRef = useRef(null);
  const screenshotTapRef = useRef(null);
  const dragIdxRef = useRef(null);
  const wakeLockRef = useRef(null);
  const dimTimerRef = useRef(null);
  const awakeTimerRef = useRef(null);

  const isLandscape = viewport.w > viewport.h;
  const isTablet = viewport.w >= 1000 && viewport.h >= 600;

  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // 30-min default Screen Wake Lock + optional 10-min OLED Dim / Tap-to-Wake
  useEffect(() => {
    const awakeMin = settings?.awakeMinutes ?? 30;
    const dimMin = settings?.dimAfterMinutes ?? 0;

    async function acquireWake() {
      try {
        if ('wakeLock' in navigator && !wakeLockRef.current) {
          wakeLockRef.current = await navigator.wakeLock.request('screen');
          wakeLockRef.current.addEventListener('release', () => { wakeLockRef.current = null; });
        }
      } catch {
        // Ignore if unsupported in WebView (native Android FLAG_KEEP_SCREEN_ON handles APK)
      }
    }

    function resetIdleTimers() {
      setIsDimmed(false);
      acquireWake();
      clearTimeout(dimTimerRef.current);
      clearTimeout(awakeTimerRef.current);

      if (dimMin > 0) {
        dimTimerRef.current = setTimeout(() => setIsDimmed(true), dimMin * 60 * 1000);
      }
      if (awakeMin > 0) {
        awakeTimerRef.current = setTimeout(() => {
          if (wakeLockRef.current) {
            wakeLockRef.current.release().catch(() => {});
            wakeLockRef.current = null;
          }
        }, awakeMin * 60 * 1000);
      }
    }

    resetIdleTimers();
    const events = ['pointerdown', 'touchstart', 'keydown'];
    events.forEach((ev) => window.addEventListener(ev, resetIdleTimers, { passive: true }));
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, resetIdleTimers));
      clearTimeout(dimTimerRef.current);
      clearTimeout(awakeTimerRef.current);
    };
  }, [settings?.awakeMinutes, settings?.dimAfterMinutes]);

  async function scanForPc(overrideUrl = null) {
    setSearching(true);
    if (overrideUrl) setSavedServerUrl(overrideUrl);
    const found = await discoverServerBase();
    setServerBase(found);
    setSearching(false);
  }

  useEffect(() => {
    if (isEmbeddedApp()) scanForPc();
  }, []);

  useEffect(() => {
    if (serverBase === null) return;
    let ws;
    let reconnectTimer;
    let alive = true;

    async function loadState() {
      try {
        const res = await fetch(toApiUrl(serverBase, '/api/state'));
        if (!res.ok) return;
        const data = await res.json();
        if (!alive) return;
        setActiveWindow(data.activeWindow || data.hostname || 'PC');
        if (typeof data.volume === 'number') setVolume(data.volume);
        if (data.privacy) setPrivacy(data.privacy);
        if (data.media) setMedia(data.media);
        setPendingList(data.pending || []);
        if (data.settings) setSettings(data.settings);
      } catch {
        // Reconnect handles offline
      }
    }

    function connectWs() {
      ws = new WebSocket(toWsUrl(serverBase));
      ws.onopen = () => {
        if (!alive) return;
        setWsConnected(true);
        loadState();
      };
      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === 'pc:activeWindow') setActiveWindow(msg.payload.activeWindow);
          else if (msg.type === 'pc:privacy') setPrivacy(msg.payload);
          else if (msg.type === 'media:state') setMedia(msg.payload);
          else if (msg.type === 'volume:updated') setVolume(msg.payload.volume);
          else if (msg.type === 'settings:updated') setSettings(msg.payload);
          else if (msg.type === 'usage:updated') setSettings((prev) => (prev ? { ...prev, usageCounts: msg.payload } : prev));
          else if (msg.type === 'hook:pending') {
            setPendingList((prev) => [msg.payload, ...prev.filter((x) => x.id !== msg.payload.id)]);
            if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
          } else if (msg.type === 'hook:resolved') {
            setPendingList((prev) => prev.filter((x) => x.id !== msg.payload.id));
          } else if (msg.type === 'claude:done') {
            showToast(msg.payload?.summary || 'Claude Code finished');
          }
        } catch {
          // ignore
        }
      };
      ws.onclose = () => {
        if (!alive) return;
        setWsConnected(false);
        reconnectTimer = setTimeout(connectWs, 2000);
      };
    }

    connectWs();
    return () => { alive = false; clearTimeout(reconnectTimer); if (ws) ws.close(); };
  }, [serverBase]);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? '' : curr)), 2200);
  }

  async function saveSettings(nextSettings) {
    setSettings(nextSettings);
    try {
      await fetch(toApiUrl(serverBase, '/api/settings'), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextSettings),
      });
    } catch {
      showToast('Could not save settings');
    }
  }

  async function resetSettings() {
    try {
      const res = await fetch(toApiUrl(serverBase, '/api/settings/reset'), { method: 'POST' });
      const data = await res.json();
      if (data.settings) setSettings(data.settings);
      showToast('Reset to v3.2.0 defaults');
    } catch {
      showToast('Reset failed');
    }
  }

  function handleVolumeChange(nextVol) {
    setVolume(nextVol);
    if (navigator.vibrate) navigator.vibrate(8);
    clearTimeout(volThrottleRef.current);
    volThrottleRef.current = setTimeout(() => {
      fetch(toApiUrl(serverBase, '/api/os/volume'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ volume: nextVol }),
      }).catch(() => {});
    }, 65);
  }

  async function handleSeekBy(delta) {
    try {
      const res = await fetch(toApiUrl(serverBase, '/api/media/seek'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ delta }),
      });
      const data = await res.json();
      if (data.detail) showToast(data.detail);
    } catch {
      showToast('PC unreachable');
    }
  }

  async function handleSeekTo(time) {
    try {
      await fetch(toApiUrl(serverBase, '/api/media/seek'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ time }),
      });
    } catch {
      showToast('PC unreachable');
    }
  }

  async function triggerAction(actionValue, { buttonId = null, actionType = 'builtin', confirm = false, label = '' } = {}) {
    if (confirm && confirmId !== buttonId) {
      setConfirmId(buttonId);
      showToast(`Tap "${label}" again to confirm`);
      setTimeout(() => setConfirmId((curr) => (curr === buttonId ? null : curr)), 3000);
      return;
    }
    setConfirmId(null);

    if (actionValue === 'screenshot') {
      if (screenshotTapRef.current) {
        clearTimeout(screenshotTapRef.current);
        screenshotTapRef.current = null;
        return triggerAction('screenshot-snip', { buttonId, actionType: 'builtin' });
      }
      screenshotTapRef.current = setTimeout(() => {
        screenshotTapRef.current = null;
        triggerAction('screenshot-full', { buttonId, actionType: 'builtin' });
      }, 270);
      return;
    }

    if (actionValue === 'media-play-pause') setIsPlaying((p) => !p);
    if (actionValue === 'wispr-toggle') setWisprRecording((r) => !r);
    if (navigator.vibrate) navigator.vibrate(18);

    try {
      const res = await fetch(toApiUrl(serverBase, '/api/os/action'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ buttonId, actionType, actionValue }),
      });
      const data = await res.json();
      if (data.detail) showToast(data.detail);
    } catch {
      showToast('PC unreachable');
    }
  }

  async function sendClaudeDecision(id, decision) {
    setPendingList((prev) => prev.filter((x) => x.id !== id));
    try {
      await fetch(toApiUrl(serverBase, '/api/claude-decide'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, decision }),
      });
      showToast(decision === 'allow' ? 'Claude Approved' : 'Claude Denied');
    } catch {
      showToast('Failed to send decision');
    }
  }

  function handleUpdateDial(patch, persist = true) {
    if (!settings) return;
    const next = { ...settings, dial: { ...settings.dial, ...patch } };
    if (persist) saveSettings(next);
    else setSettings(next);
  }

  function handleCornerPress(slotKey, cfg) {
    const act = cfg?.action;
    if (act === 'toggle-drawer') setDrawerOpen((o) => !o);
    else if (act === 'toggle-favorites') {
      setFavoritesOnly((f) => {
        const next = !f;
        showToast(next ? 'Showing Favorites' : 'Showing All');
        return next;
      });
    } else if (act === 'toggle-timeline') setTimelineOpen((t) => !t);
    else if (act === 'toggle-categories') setCategoriesOpen((c) => !c);
    else if (act === 'open-settings') setShowSettings(true);
    else if (act === 'toggle-edit') setEditMode((e) => !e);
    else if (act === 'toggle-theme') {
      const currSkin = APP_SKINS[settings.appSkin] || APP_SKINS['ai-ui'];
      saveSettings({ ...settings, appSkin: currSkin.isLight ? 'ai-ui' : 'ipad-light' });
    } else if (act) {
      triggerAction(act);
    }
  }

  function cycleTileSize(id) {
    const sizes = ['1x1', '2x1', '1x2', '2x2'];
    saveSettings({
      ...settings,
      buttons: settings.buttons.map((b) =>
        b.id === id ? { ...b, size: sizes[(sizes.indexOf(b.size || '1x1') + 1) % sizes.length] } : b
      ),
    });
  }

  function moveButton(fromId, toId) {
    if (!fromId || !toId || fromId === toId) return;
    const arr = [...settings.buttons];
    const fromIdx = arr.findIndex((b) => b.id === fromId);
    const toIdx = arr.findIndex((b) => b.id === toId);
    if (fromIdx < 0 || toIdx < 0) return;
    const [moved] = arr.splice(fromIdx, 1);
    arr.splice(toIdx, 0, moved);
    saveSettings({ ...settings, buttons: arr });
  }

  function nudgeButton(id, delta) {
    const arr = [...settings.buttons];
    const idx = arr.findIndex((b) => b.id === id);
    const nextIdx = idx + delta;
    if (idx < 0 || nextIdx < 0 || nextIdx >= arr.length) return;
    const [moved] = arr.splice(idx, 1);
    arr.splice(nextIdx, 0, moved);
    saveSettings({ ...settings, buttons: arr });
  }

  const visibleButtons = useMemo(() => {
    if (!settings?.buttons) return [];
    return settings.buttons.filter((b) => {
      if (favoritesOnly && !b.favorite) return false;
      if (activeCategory !== 'all' && (b.category || 'system') !== activeCategory) return false;
      return true;
    });
  }, [settings?.buttons, favoritesOnly, activeCategory]);

  // Android APK Connection Screen when PC server isn't found yet
  if (serverBase === null) {
    return (
      <div className="min-h-dvh bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 gap-5">
        <div className="text-center space-y-1">
          <h1 className="text-xl font-bold tracking-tight">My Keypad <span className="text-xs font-mono text-cyan-400">v3.2.0</span></h1>
          <p className="text-xs text-slate-400">
            {searching ? 'Scanning USB & PC Hotspot (192.168.137.1)...' : 'Start My Keypad on your PC, then tap a connection below:'}
          </p>
        </div>

        <div className="w-full max-w-sm space-y-2.5">
          {PRESET_URLS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => scanForPc(preset.url)}
              className="w-full p-3.5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between text-left active:scale-95"
            >
              <div className="flex items-center gap-3">
                {preset.id === 'usb' ? <Usb className="w-5 h-5 text-cyan-400" /> : <Radio className="w-5 h-5 text-emerald-400" />}
                <div>
                  <div className="text-sm font-semibold">{preset.label}</div>
                  <div className="text-[11px] font-mono text-slate-400">{preset.url}</div>
                </div>
              </div>
              <span className="text-xs text-cyan-400 font-semibold">Connect</span>
            </button>
          ))}

          <form
            onSubmit={(e) => { e.preventDefault(); scanForPc(manualUrl); }}
            className="flex gap-2 pt-2"
          >
            <input
              type="url"
              value={manualUrl}
              onChange={(e) => setManualUrl(e.target.value)}
              placeholder="http://192.168.1.x:4040"
              className="flex-1 bg-black border border-slate-800 rounded-xl px-3 py-2.5 text-xs font-mono"
            />
            <button type="submit" className="px-4 py-2.5 rounded-xl bg-cyan-500 text-black font-bold text-xs">Go</button>
          </form>

          <button
            type="button"
            onClick={() => scanForPc()}
            className="w-full py-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300 flex items-center justify-center gap-2"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${searching ? 'animate-spin' : ''}`} />
            Auto-Scan Again
          </button>
        </div>
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="min-h-dvh bg-slate-950 text-slate-300 flex items-center justify-center text-sm">
        Connecting to My Keypad v3.2.0...
      </div>
    );
  }

  const skin = APP_SKINS[settings.appSkin] || APP_SKINS['ai-ui'];
  const isZeroHeader = (settings.layoutMode || 'zero-header') === 'zero-header';
  const timelineStyle = settings.timelineStyle || 'full-width';
  const cols = isLandscape ? (isTablet ? Math.max(5, settings.landscapeCols || 4) : settings.landscapeCols || 4) : settings.portraitCols || 3;
  const activeRequest = pendingList[0];
  const dialMode = settings.dial?.mode || 'docked';

  // Auto-scale dial cleanly for Phone / S23 Ultra / Lenovo P11 tablet
  const autoDialSize = isLandscape
    ? Math.min(settings.dial?.size || 192, Math.max(142, viewport.h - (timelineOpen && timelineStyle === 'full-width' ? 112 : 68)))
    : Math.min(settings.dial?.size || 180, 180);

  const effectiveDialConfig = { ...settings.dial, size: autoDialSize };

  const micLive = privacy.micActive || wisprRecording;
  const camLive = privacy.camActive;

  const cornerStates = {
    topLeft: drawerOpen,
    topRight: favoritesOnly,
    bottomLeft: timelineOpen,
    bottomRight: categoriesOpen || activeCategory !== 'all',
  };

  const dialNode =
    dialMode === 'docked' || dialMode === 'floating' ? (
      <JogDial
        dialConfig={effectiveDialConfig}
        dialSkinId={settings.dialSkin || settings.appSkin}
        volume={volume}
        isPlaying={isPlaying}
        onVolumeChange={handleVolumeChange}
        onTriggerAction={(act) => triggerAction(act)}
        onSeekBy={handleSeekBy}
        onUpdateDial={handleUpdateDial}
        showCornerArcs={isZeroHeader && dialMode === 'docked'}
        cornerButtons={settings.cornerButtons}
        cornerStates={cornerStates}
        onCornerPress={handleCornerPress}
      />
    ) : null;

  const topBarContent = (
    <div className={`flex items-center justify-between gap-2 px-3 py-1.5 rounded-2xl border backdrop-blur-xl shadow-2xl ${skin.headerClass}`}>
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-xs sm:text-sm font-bold tracking-tight whitespace-nowrap">
          My Keypad <span className="text-[10px] font-mono text-cyan-400">v3.2.0</span>
        </span>
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${
            wsConnected ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' : 'bg-rose-500/20 text-rose-400 border-rose-500/40'
          }`}
        >
          {wsConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
          {wsConnected ? 'LIVE' : 'OFF'}
        </span>
        <span className={`hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border truncate max-w-[130px] ${skin.pillClass}`}>
          {activeWindow}
        </span>

        {/* Live Blinking PC Mic & Camera Privacy Indicators */}
        <span
          title={privacy.micApp ? `Mic active: ${privacy.micApp}` : 'PC Microphone status'}
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border transition ${
            micLive
              ? 'bg-rose-600/85 border-rose-300 text-white animate-pulse shadow-[0_0_12px_rgba(244,63,94,0.9)]'
              : 'bg-slate-900/70 border-slate-700 text-slate-500'
          }`}
        >
          <Mic className="w-3 h-3" /> MIC
        </span>
        <span
          title={privacy.camApp ? `Camera active: ${privacy.camApp}` : 'PC Webcam status'}
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border transition ${
            camLive
              ? 'bg-red-600/90 border-red-300 text-white animate-pulse shadow-[0_0_12px_rgba(239,68,68,0.9)]'
              : 'bg-slate-900/70 border-slate-700 text-slate-500'
          }`}
        >
          <Video className="w-3 h-3" /> CAM
        </span>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={() => saveSettings({ ...settings, appSkin: skin.isLight ? 'ai-ui' : 'ipad-light' })}
          aria-label="Toggle Night Mode"
          className={`p-1.5 rounded-lg border active:scale-95 ${skin.pillClass}`}
        >
          {skin.isLight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
        </button>
        <button
          type="button"
          onClick={() => setEditMode((e) => !e)}
          aria-label="Edit & Resize Tiles"
          className={`p-1.5 rounded-lg border active:scale-95 ${editMode ? 'bg-amber-500 text-black border-amber-400' : skin.pillClass}`}
        >
          <Move className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => { setDrawerOpen(false); setShowSettings(true); }}
          aria-label="Open Settings"
          className={`p-1.5 rounded-lg border active:scale-95 ${skin.pillClass}`}
        >
          <Settings className="w-3.5 h-3.5" />
        </button>
        {isZeroHeader && (
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close Top Drawer"
            className={`p-1.5 rounded-lg border active:scale-95 ${skin.pillClass}`}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div
      style={{
        paddingLeft: 'max(8px, env(safe-area-inset-left))',
        paddingRight: 'max(8px, env(safe-area-inset-right))',
        paddingTop: 'max(6px, env(safe-area-inset-top))',
        paddingBottom: 'max(6px, env(safe-area-inset-bottom))',
      }}
      className={`h-dvh w-full flex flex-col overflow-hidden transition-colors duration-200 ${skin.pageClass}`}
    >
      {/* Classic Header Mode (Option 1 / v2 / v3.0) */}
      {!isZeroHeader && <div className="shrink-0 pb-1.5">{topBarContent}</div>}

      {/* Zero-Header Mode: Floating Horizontal Top Drawer (opens from Top-Left RED corner; tap outside closes) */}
      {isZeroHeader && drawerOpen && (
        <>
          <div
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-30 bg-black/35 backdrop-blur-[1px]"
          />
          <div className="fixed top-2 left-3 right-3 z-40">{topBarContent}</div>
        </>
      )}

      {/* Always-visible discreet blinking Mic/Cam alert even when Top Drawer is closed */}
      {isZeroHeader && !drawerOpen && (micLive || camLive) && (
        <div className="fixed top-1.5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 pointer-events-none">
          {micLive && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-600/90 border border-rose-300 text-white text-[10px] font-bold animate-pulse shadow-lg">
              <Mic className="w-3 h-3" /> MIC LIVE
            </span>
          )}
          {camLive && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-600/95 border border-red-300 text-white text-[10px] font-bold animate-pulse shadow-lg">
              <Video className="w-3 h-3" /> CAM LIVE
            </span>
          )}
        </div>
      )}

      {/* Claude Code Pending Permission Banner */}
      {activeRequest && (
        <div className="shrink-0 pb-1.5 z-20">
          <div className="rounded-2xl bg-slate-950 border border-amber-500/70 p-2.5 text-slate-100 shadow-xl flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-bold text-amber-400">
                Claude Code • {activeRequest.toolName} {pendingList.length > 1 ? `(+${pendingList.length - 1})` : ''}
              </div>
              <div className="text-[10px] font-mono text-slate-300 truncate">{activeRequest.commandPreview}</div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button type="button" onClick={() => sendClaudeDecision(activeRequest.id, 'deny')} className="px-3 py-1.5 rounded-xl bg-rose-950 border border-rose-700 text-rose-200 font-bold text-xs inline-flex items-center gap-1">
                <ShieldX className="w-3.5 h-3.5" /> Deny
              </button>
              <button type="button" onClick={() => sendClaudeDecision(activeRequest.id, 'allow')} className="px-3 py-1.5 rounded-xl bg-emerald-500 text-black font-bold text-xs inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Allow
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Edge-to-Edge Workspace */}
      <main className={`flex-1 min-h-0 flex gap-2.5 ${isLandscape ? 'flex-row items-stretch' : 'flex-col'}`}>
        {/* Left-Handed Jog Dial Zone (with Bottom-Left Camera Punch-Hole Safe Margin) */}
        {dialMode === 'docked' && (!isLandscape || settings.dial.dockSide === 'left') && (
          <div className="flex items-center justify-center shrink-0 pl-2 sm:pl-3 pr-1">
            {dialNode}
          </div>
        )}

        {/* Right Side: Optional Category Filter + Resizable Drag-Anywhere Grid + Optional Under-Grid Timeline */}
        <div className="flex-1 min-w-0 min-h-0 flex flex-col gap-1.5">
          {/* Categories Strip (toggled by Bottom-Right PINK button) */}
          {categoriesOpen && (
            <div className="shrink-0 flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveCategory(c.id)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border shrink-0 transition active:scale-95 ${
                    activeCategory === c.id
                      ? 'bg-pink-500 text-black border-pink-300 shadow-[0_0_12px_rgba(236,72,153,0.5)]'
                      : 'bg-slate-900/80 text-slate-300 border-slate-700'
                  }`}
                >
                  {c.label}
                </button>
              ))}
              {favoritesOnly && (
                <button
                  type="button"
                  onClick={() => setFavoritesOnly(false)}
                  className="px-2 py-1 rounded-xl text-[10px] font-bold bg-emerald-500/20 border border-emerald-400 text-emerald-300 shrink-0"
                >
                  ★ Favs On ×
                </button>
              )}
            </div>
          )}

          {/* Resizable & Drag-Anywhere Tile Grid */}
          <section
            style={{
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
              gridAutoRows: isLandscape ? (isTablet ? 'minmax(88px, 1fr)' : 'minmax(68px, 1fr)') : 'minmax(82px, auto)',
            }}
            className="flex-1 min-h-0 grid gap-2 grid-flow-dense content-start overflow-y-auto pr-0.5"
          >
            {visibleButtons.map((b) => {
              const isConfirming = confirmId === b.id;
              const isRec = b.actionValue === 'wispr-toggle' && wisprRecording;
              const isLetterBadge = b.badge && b.badge.length <= 2 && b.badge !== 'APP';
              return (
                <div
                  key={b.id}
                  draggable={editMode}
                  onDragStart={() => { dragIdxRef.current = b.id; }}
                  onDragOver={(e) => { if (editMode) e.preventDefault(); }}
                  onDrop={() => { if (editMode) moveButton(dragIdxRef.current, b.id); }}
                  onClick={() => {
                    if (editMode) { cycleTileSize(b.id); return; }
                    triggerAction(b.actionValue, { buttonId: b.id, actionType: b.actionType, confirm: b.confirm, label: b.label });
                  }}
                  role="button"
                  tabIndex={0}
                  className={`relative rounded-2xl p-2 flex flex-col items-center justify-center gap-1 transition active:scale-95 cursor-pointer ${
                    SIZE_CLASSES[b.size || '1x1']
                  } ${getTileClasses(b.color, settings.appSkin)} ${
                    isRec ? 'ring-2 ring-rose-400 animate-pulse' : ''
                  } ${editMode ? 'ring-2 ring-amber-400/80' : ''}`}
                >
                  {b.badge && !editMode && (
                    <span
                      className={`absolute top-1.5 right-1.5 flex items-center justify-center font-bold border ${
                        isLetterBadge
                          ? 'w-5 h-5 rounded-full bg-slate-800/95 border-slate-500 text-[10px] text-white shadow'
                          : 'px-1.5 py-0.5 rounded-md bg-slate-900/90 border-slate-600/80 text-[8px] tracking-wider text-cyan-200'
                      }`}
                    >
                      {b.badge}
                    </span>
                  )}

                  {editMode && (
                    <>
                      <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded bg-black/85 text-amber-300 text-[9px] font-mono">
                        {b.size || '1x1'}
                      </span>
                      <div className="absolute bottom-1 inset-x-1 flex justify-between pointer-events-auto">
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); nudgeButton(b.id, -1); }}
                          className="w-5 h-5 rounded-md bg-black/80 text-amber-300 flex items-center justify-center"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); nudgeButton(b.id, 1); }}
                          className="w-5 h-5 rounded-md bg-black/80 text-amber-300 flex items-center justify-center"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}

                  <BrandIcon name={b.icon} className={b.size === '2x2' ? 'w-10 h-10' : 'w-6 h-6 sm:w-7 sm:h-7'} isPlaying={isPlaying} />
                  <span className="text-[10px] sm:text-[11px] font-bold leading-tight text-center line-clamp-2">
                    {isConfirming ? `Confirm ${b.label}` : isRec ? 'Recording...' : b.label}
                  </span>
                </div>
              );
            })}

            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className={`rounded-2xl p-2 border-2 border-dashed flex flex-col items-center justify-center gap-1 opacity-65 hover:opacity-100 active:scale-95 ${skin.pillClass}`}
            >
              <Plus className="w-5 h-5" />
              <span className="text-[10px] font-semibold">Add / Edit</span>
            </button>
          </section>

          {/* Option 1 Style: Under-Grid Collapsible Media Timeline */}
          {timelineOpen && timelineStyle === 'under-grid' && (
            <div className="shrink-0 pt-0.5">
              <MediaTimeline
                media={media}
                onSeekTo={handleSeekTo}
                onSeekBy={handleSeekBy}
                onHide={() => setTimelineOpen(false)}
                compact
              />
            </div>
          )}
        </div>

        {dialMode === 'docked' && isLandscape && settings.dial.dockSide === 'right' && (
          <div className="flex items-center justify-center shrink-0 pl-1 pr-2">{dialNode}</div>
        )}
      </main>

      {/* Option 2 Style: Full-Width Collapsible Bottom Media Timeline */}
      {timelineOpen && timelineStyle === 'full-width' && (
        <div className="shrink-0 pt-1.5">
          <MediaTimeline
            media={media}
            onSeekTo={handleSeekTo}
            onSeekBy={handleSeekBy}
            onHide={() => setTimelineOpen(false)}
          />
        </div>
      )}

      {dialMode === 'floating' && dialNode}

      {(toast || editMode) && (
        <div className="fixed bottom-2 left-1/2 -translate-x-1/2 z-40 px-3 py-1 rounded-full bg-black/90 border border-slate-700 text-slate-100 text-[11px] font-medium shadow-lg pointer-events-none">
          {editMode ? 'Edit Mode: Tap tile to resize (1x1 -> 2x2) • Use < > or drag to move' : toast}
        </div>
      )}

      {/* Optional OLED Dim Shield — Tap anywhere to wake instantly */}
      {isDimmed && (
        <div
          onClick={() => setIsDimmed(false)}
          className="fixed inset-0 z-50 bg-black/96 flex flex-col items-center justify-center gap-2 cursor-pointer"
        >
          <div className="text-xs font-mono text-slate-500">My Keypad v3.2.0 • Standby</div>
          <div className="text-[11px] text-slate-600">Tap anywhere to wake</div>
        </div>
      )}

      {showSettings && (
        <SettingsModal
          settings={settings}
          onSave={saveSettings}
          onReset={resetSettings}
          onTestHook={() => fetch(toApiUrl(serverBase, '/api/claude-test'), { method: 'POST' }).catch(() => {})}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}
