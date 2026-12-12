import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Wifi,
  WifiOff,
  Settings,
  Sun,
  Moon,
  Eye,
  EyeOff,
  ShieldCheck,
  ShieldX,
  Play,
  Pause,
  Plus,
  Move,
  Flame,
  RefreshCw,
  Usb,
  Radio,
} from 'lucide-react';
import { APP_SKINS, getTileClasses } from './skins';
import BrandIcon from './components/BrandIcon';
import JogDial from './components/JogDial';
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

export default function App() {
  const [serverBase, setServerBase] = useState(() => (isEmbeddedApp() ? null : ''));
  const [searching, setSearching] = useState(() => isEmbeddedApp());
  const [manualUrl, setManualUrl] = useState(() => getSavedServerUrl() || 'http://192.168.137.1:4040');

  const [wsConnected, setWsConnected] = useState(false);
  const [activeWindow, setActiveWindow] = useState('PC');
  const [volume, setVolume] = useState(68);
  const [isPlaying, setIsPlaying] = useState(false);
  const [wisprRecording, setWisprRecording] = useState(false);
  const [settings, setSettings] = useState(null);
  const [pendingList, setPendingList] = useState([]);
  const [toast, setToast] = useState('');
  const [confirmId, setConfirmId] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isLandscape, setIsLandscape] = useState(() => window.innerWidth > window.innerHeight);

  const volThrottleRef = useRef(null);
  const screenshotTapRef = useRef(null);
  const dragIdxRef = useRef(null);

  useEffect(() => {
    const onResize = () => setIsLandscape(window.innerWidth > window.innerHeight);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  async function scanForPc(overrideUrl = null) {
    setSearching(true);
    if (overrideUrl) setSavedServerUrl(overrideUrl);
    const found = await discoverServerBase();
    setServerBase(found);
    setSearching(false);
  }

  useEffect(() => {
    if (isEmbeddedApp()) {
      scanForPc();
    }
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
    setTimeout(() => setToast((curr) => (curr === msg ? '' : curr)), 2400);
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
      showToast('Reset to v3.1.3 defaults');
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
    if (navigator.vibrate) navigator.vibrate(20);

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

  function cycleTileSize(id) {
    const sizes = ['1x1', '2x1', '1x2', '2x2'];
    saveSettings({
      ...settings,
      buttons: settings.buttons.map((b) =>
        b.id === id ? { ...b, size: sizes[(sizes.indexOf(b.size || '1x1') + 1) % sizes.length] } : b
      ),
    });
  }

  function moveButton(fromIdx, toIdx) {
    if (fromIdx === toIdx || fromIdx == null || toIdx == null) return;
    const arr = [...settings.buttons];
    const [moved] = arr.splice(fromIdx, 1);
    arr.splice(toIdx, 0, moved);
    saveSettings({ ...settings, buttons: arr });
  }

  const top3Buttons = useMemo(() => {
    if (!settings?.buttons) return [];
    const counts = settings.usageCounts || {};
    return [...settings.buttons].sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0)).slice(0, 3);
  }, [settings]);

  // Android APK Connection Screen when PC server isn't found yet
  if (serverBase === null) {
    return (
      <div className="min-h-dvh bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 gap-5">
        <div className="text-center space-y-1">
          <h1 className="text-xl font-bold tracking-tight">My Keypad <span className="text-xs font-mono text-cyan-400">v3.1.3.1</span></h1>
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
            onSubmit={(e) => {
              e.preventDefault();
              scanForPc(manualUrl);
            }}
            className="flex gap-2 pt-2"
          >
            <input
              type="url"
              value={manualUrl}
              onChange={(e) => setManualUrl(e.target.value)}
              placeholder="http://192.168.1.x:4040"
              className="flex-1 bg-black border border-slate-800 rounded-xl px-3 py-2.5 text-xs font-mono"
            />
            <button type="submit" className="px-4 py-2.5 rounded-xl bg-cyan-500 text-black font-bold text-xs">
              Go
            </button>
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
        Connecting to My Keypad v3.1.3.1...
      </div>
    );
  }

  const skin = APP_SKINS[settings.appSkin] || APP_SKINS['ai-ui'];
  const cols = isLandscape ? settings.landscapeCols || 5 : settings.portraitCols || 3;
  const activeRequest = pendingList[0];
  const dialMode = settings.dial?.mode || 'floating';

  const dialNode =
    dialMode === 'docked' || dialMode === 'floating' ? (
      <JogDial
        dialConfig={settings.dial}
        dialSkinId={settings.dialSkin || settings.appSkin}
        volume={volume}
        isPlaying={isPlaying}
        onVolumeChange={handleVolumeChange}
        onTriggerAction={(act) => triggerAction(act)}
        onUpdateDial={handleUpdateDial}
      />
    ) : null;

  return (
    <div className={`min-h-dvh w-full flex flex-col transition-colors duration-200 ${skin.pageClass}`}>
      <header className={`sticky top-0 z-30 flex items-center justify-between gap-2 px-2.5 py-1.5 border-b backdrop-blur-md ${skin.headerClass}`}>
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-sm font-bold tracking-tight whitespace-nowrap">
            My Keypad <span className="text-[10px] font-mono opacity-65">v3.1.3.1</span>
          </span>
          <span className={`hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border truncate max-w-[130px] ${skin.pillClass}`}>
            Active: {activeWindow}
          </span>
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${
              wsConnected ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' : 'bg-rose-500/20 text-rose-400 border-rose-500/40'
            }`}
          >
            {wsConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
            {wsConnected ? 'Live' : 'Off'}
          </span>
        </div>

        {dialMode === 'collapsed' && (
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold shrink-0 ${skin.pillClass}`}>
            <button type="button" onClick={() => triggerAction('media-play-pause')} className="active:scale-90">
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <span className="tabular-nums">{volume}%</span>
            <button type="button" onClick={() => handleUpdateDial({ mode: 'floating' })} className="text-cyan-400 underline underline-offset-2 text-[10px]">
              Expand
            </button>
          </div>
        )}

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => handleUpdateDial({ mode: dialMode === 'hidden' || dialMode === 'collapsed' ? 'floating' : 'collapsed' })}
            aria-label="Toggle Jog Dial"
            className={`p-1.5 rounded-lg border active:scale-95 ${skin.pillClass}`}
          >
            {dialMode === 'hidden' || dialMode === 'collapsed' ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => saveSettings({ ...settings, appSkin: skin.isLight ? 'ai-ui' : 'ipad-light' })}
            aria-label="Toggle Theme"
            className={`p-1.5 rounded-lg border active:scale-95 ${skin.pillClass}`}
          >
            {skin.isLight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => setEditMode((e) => !e)}
            aria-label="Edit & Resize Buttons"
            className={`p-1.5 rounded-lg border active:scale-95 ${editMode ? 'bg-amber-500 text-black border-amber-400' : skin.pillClass}`}
          >
            <Move className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setShowSettings(true)}
            aria-label="Open Settings"
            className={`p-1.5 rounded-lg border active:scale-95 ${skin.pillClass}`}
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {activeRequest && (
        <div className="px-2.5 pt-2">
          <div className="rounded-2xl bg-slate-950 border border-amber-500/70 p-3 text-slate-100 shadow-xl">
            <div className="flex items-center justify-between text-xs font-bold text-amber-400 mb-1.5">
              <span>Claude Code • {activeRequest.toolName}</span>
              {pendingList.length > 1 && <span>+{pendingList.length - 1} waiting</span>}
            </div>
            <pre className="text-[11px] font-mono bg-black/80 border border-slate-800 rounded-xl p-2 whitespace-pre-wrap break-all max-h-20 overflow-y-auto">
              {activeRequest.commandPreview}
            </pre>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <button type="button" onClick={() => sendClaudeDecision(activeRequest.id, 'deny')} className="py-2 rounded-xl bg-rose-950 border border-rose-700 text-rose-200 font-semibold text-xs flex items-center justify-center gap-1.5">
                <ShieldX className="w-4 h-4" /> Deny
              </button>
              <button type="button" onClick={() => sendClaudeDecision(activeRequest.id, 'allow')} className="py-2 rounded-xl bg-emerald-500 text-black font-semibold text-xs flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-4 h-4" /> Allow
              </button>
            </div>
          </div>
        </div>
      )}

      {settings.showTop3 && !isLandscape && (
        <div className="px-2.5 pt-2 flex items-center gap-1.5 overflow-x-auto">
          <Flame className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          {top3Buttons.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => triggerAction(b.actionValue, { buttonId: b.id, actionType: b.actionType, confirm: b.confirm, label: b.label })}
              className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold active:scale-95 ${skin.pillClass}`}
            >
              <BrandIcon name={b.icon} className="w-3.5 h-3.5" isPlaying={isPlaying} />
              {b.label} {b.badge ? `(${b.badge})` : ''}
            </button>
          ))}
        </div>
      )}

      <main className={`flex-1 p-2.5 flex gap-3 overflow-y-auto ${isLandscape ? 'flex-row items-stretch' : 'flex-col'}`}>
        {dialMode === 'docked' && (!isLandscape || settings.dial.dockSide === 'left') && (
          <div className="flex items-center justify-center shrink-0 py-1">{dialNode}</div>
        )}

        <section
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gridAutoRows: isLandscape ? 'minmax(74px, 1fr)' : 'minmax(86px, auto)',
          }}
          className="flex-1 grid gap-2.5 grid-flow-dense content-start"
        >
          {settings.buttons.map((b, idx) => {
            const isConfirming = confirmId === b.id;
            const isRec = b.actionValue === 'wispr-toggle' && wisprRecording;
            const isLetterBadge = b.badge && b.badge.length <= 2 && b.badge !== 'APP';
            return (
              <button
                key={b.id}
                type="button"
                draggable={editMode}
                onDragStart={() => { dragIdxRef.current = idx; }}
                onDragOver={(e) => { if (editMode) e.preventDefault(); }}
                onDrop={() => { if (editMode) moveButton(dragIdxRef.current, idx); }}
                onClick={() => {
                  if (editMode) { cycleTileSize(b.id); return; }
                  triggerAction(b.actionValue, { buttonId: b.id, actionType: b.actionType, confirm: b.confirm, label: b.label });
                }}
                className={`relative rounded-2xl p-2 flex flex-col items-center justify-center gap-1.5 transition active:scale-95 ${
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
                  <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded bg-black/80 text-amber-300 text-[9px] font-mono">
                    {b.size || '1x1'}
                  </span>
                )}

                <BrandIcon name={b.icon} className={b.size === '2x2' ? 'w-10 h-10' : 'w-7 h-7'} isPlaying={isPlaying} />
                <span className="text-[11px] font-bold leading-tight text-center line-clamp-2">
                  {isConfirming ? `Confirm ${b.label}` : isRec ? 'Recording...' : b.label}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setShowSettings(true)}
            className={`rounded-2xl p-2 border-2 border-dashed flex flex-col items-center justify-center gap-1 opacity-70 hover:opacity-100 active:scale-95 ${skin.pillClass}`}
          >
            <Plus className="w-5 h-5" />
            <span className="text-[10px] font-semibold">Add / Edit</span>
          </button>
        </section>

        {dialMode === 'docked' && isLandscape && settings.dial.dockSide === 'right' && (
          <div className="flex items-center justify-center shrink-0 py-1">{dialNode}</div>
        )}
      </main>

      {dialMode === 'floating' && dialNode}

      {(toast || editMode) && (
        <div className="fixed bottom-2 left-1/2 -translate-x-1/2 z-40 px-3 py-1 rounded-full bg-black/85 border border-slate-700 text-slate-100 text-[11px] font-medium shadow-lg pointer-events-none">
          {editMode ? 'Edit Mode: Tap any button to resize (1x1 -> 2x2) or drag to reorder' : toast}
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
