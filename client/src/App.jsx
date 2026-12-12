import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Wifi,
  WifiOff,
  Settings,
  Sun,
  Moon,
  Eye,
  EyeOff,
  Sliders,
  ShieldCheck,
  ShieldX,
  Play,
  Pause,
  Plus,
  Move,
  Flame,
} from 'lucide-react';
import { APP_SKINS, getTileClasses } from './skins';
import BrandIcon from './components/BrandIcon';
import JogDial from './components/JogDial';
import SettingsModal from './components/SettingsModal';

const SIZE_CLASSES = {
  '1x1': 'col-span-1 row-span-1',
  '2x1': 'col-span-2 row-span-1',
  '1x2': 'col-span-1 row-span-2',
  '2x2': 'col-span-2 row-span-2',
};

export default function App() {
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

  useEffect(() => {
    let ws;
    let reconnectTimer;
    let alive = true;

    async function loadState() {
      try {
        const res = await fetch('/api/state');
        if (!res.ok) return;
        const data = await res.json();
        if (!alive) return;
        setActiveWindow(data.activeWindow || data.hostname || 'PC');
        if (typeof data.volume === 'number') setVolume(data.volume);
        setPendingList(data.pending || []);
        if (data.settings) setSettings(data.settings);
      } catch {
        // Reconnect handles offline state
      }
    }

    function connectWs() {
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      ws = new WebSocket(`${proto}//${window.location.host}/ws`);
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
          else if (msg.type === 'usage:updated') {
            setSettings((prev) => (prev ? { ...prev, usageCounts: msg.payload } : prev));
          } else if (msg.type === 'hook:pending') {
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
    return () => {
      alive = false;
      clearTimeout(reconnectTimer);
      if (ws) ws.close();
    };
  }, []);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? '' : curr)), 2400);
  }

  async function saveSettings(nextSettings) {
    setSettings(nextSettings);
    try {
      await fetch('/api/settings', {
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
      const res = await fetch('/api/settings/reset', { method: 'POST' });
      const data = await res.json();
      if (data.settings) setSettings(data.settings);
      showToast('Reset to defaults');
    } catch {
      showToast('Reset failed');
    }
  }

  function handleVolumeChange(nextVol) {
    setVolume(nextVol);
    if (navigator.vibrate) navigator.vibrate(8);
    clearTimeout(volThrottleRef.current);
    volThrottleRef.current = setTimeout(() => {
      fetch('/api/os/volume', {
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

    // Special dual-tap screenshot logic: 1 tap = full screen, quick 2 taps = Snipping Tool standby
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
      const res = await fetch('/api/os/action', {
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
      await fetch('/api/claude-decide', {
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
    const next = {
      ...settings,
      buttons: settings.buttons.map((b) =>
        b.id === id ? { ...b, size: sizes[(sizes.indexOf(b.size || '1x1') + 1) % sizes.length] } : b
      ),
    };
    saveSettings(next);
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
    return [...settings.buttons]
      .sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0))
      .slice(0, 3);
  }, [settings]);

  if (!settings) {
    return (
      <div className="min-h-dvh bg-black text-zinc-300 flex items-center justify-center text-sm">
        Connecting to My Keypad...
      </div>
    );
  }

  const skin = APP_SKINS[settings.appSkin] || APP_SKINS.obsidian;
  const cols = isLandscape ? settings.landscapeCols || 6 : settings.portraitCols || 3;
  const activeRequest = pendingList[0];
  const dialMode = settings.dial?.mode || 'docked';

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
      {/* Ultra-compact flush top bar */}
      <header className={`sticky top-0 z-30 flex items-center justify-between gap-2 px-2.5 py-1.5 border-b backdrop-blur-md ${skin.headerClass}`}>
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-sm font-bold tracking-tight whitespace-nowrap">My Keypad <span className="text-[10px] font-mono opacity-65">v2.0.1</span></span>
          <span className={`hidden xs:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border truncate max-w-[130px] ${skin.pillClass}`}>
            Active: {activeWindow}
          </span>
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${
              wsConnected
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                : 'bg-rose-500/20 text-rose-400 border-rose-500/40'
            }`}
          >
            {wsConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
            {wsConnected ? 'Live' : 'Off'}
          </span>
        </div>

        {/* Collapsed Mini Jog Pill right in the top bar */}
        {dialMode === 'collapsed' && (
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold shrink-0 ${skin.pillClass}`}>
            <button type="button" onClick={() => triggerAction('media-play-pause')} className="active:scale-90">
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <span className="tabular-nums">{volume}%</span>
            <button
              type="button"
              onClick={() => handleUpdateDial({ mode: 'floating' })}
              className="text-emerald-400 underline underline-offset-2 text-[10px]"
            >
              Expand
            </button>
          </div>
        )}

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() =>
              handleUpdateDial({
                mode: dialMode === 'hidden' || dialMode === 'collapsed' ? 'docked' : 'collapsed',
              })
            }
            aria-label="Toggle Jog Dial"
            className={`p-1.5 rounded-lg border active:scale-95 ${skin.pillClass}`}
          >
            {dialMode === 'hidden' || dialMode === 'collapsed' ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={() =>
              saveSettings({
                ...settings,
                appSkin: skin.isLight ? 'obsidian' : 'ipad-light',
              })
            }
            aria-label="Toggle Light/Dark Mode"
            className={`p-1.5 rounded-lg border active:scale-95 ${skin.pillClass}`}
          >
            {skin.isLight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => setEditMode((e) => !e)}
            aria-label="Edit Layout"
            className={`p-1.5 rounded-lg border active:scale-95 ${
              editMode ? 'bg-amber-500 text-black border-amber-400' : skin.pillClass
            }`}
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

      {/* Live Claude Code Permission Banner */}
      {activeRequest && (
        <div className="px-2.5 pt-2">
          <div className="rounded-2xl bg-zinc-950 border border-amber-500/70 p-3 text-zinc-100 shadow-xl">
            <div className="flex items-center justify-between text-xs font-bold text-amber-400 mb-1.5">
              <span>Claude Code • {activeRequest.toolName}</span>
              {pendingList.length > 1 && <span>+{pendingList.length - 1} waiting</span>}
            </div>
            <pre className="text-[11px] font-mono bg-black/80 border border-zinc-800 rounded-xl p-2 whitespace-pre-wrap break-all max-h-20 overflow-y-auto">
              {activeRequest.commandPreview}
            </pre>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <button
                type="button"
                onClick={() => sendClaudeDecision(activeRequest.id, 'deny')}
                className="py-2 rounded-xl bg-rose-950 border border-rose-700 text-rose-200 font-semibold text-xs flex items-center justify-center gap-1.5"
              >
                <ShieldX className="w-4 h-4" /> Deny
              </button>
              <button
                type="button"
                onClick={() => sendClaudeDecision(activeRequest.id, 'allow')}
                className="py-2 rounded-xl bg-emerald-600 text-black font-semibold text-xs flex items-center justify-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" /> Allow
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top 3 Most Used */}
      {settings.showTop3 && !isLandscape && (
        <div className="px-2.5 pt-2 flex items-center gap-1.5 overflow-x-auto">
          <Flame className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          {top3Buttons.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() =>
                triggerAction(b.actionValue, {
                  buttonId: b.id,
                  actionType: b.actionType,
                  confirm: b.confirm,
                  label: b.label,
                })
              }
              className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold active:scale-95 ${skin.pillClass}`}
            >
              <BrandIcon name={b.icon} className="w-3.5 h-3.5" isPlaying={isPlaying} />
              {b.label}
            </button>
          ))}
        </div>
      )}

      {/* Main Content Area: Docked Dial + Scrollable Resizable Grid */}
      <main
        className={`flex-1 p-2.5 flex gap-3 overflow-y-auto ${
          isLandscape ? 'flex-row items-stretch' : 'flex-col'
        }`}
      >
        {dialMode === 'docked' && (!isLandscape || settings.dial.dockSide === 'left') && (
          <div className="flex items-center justify-center shrink-0 py-1">{dialNode}</div>
        )}

        <section
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gridAutoRows: isLandscape ? 'minmax(74px, 1fr)' : 'minmax(86px, auto)',
          }}
          className="flex-1 grid gap-2 grid-flow-dense content-start"
        >
          {settings.buttons.map((b, idx) => {
            const isConfirming = confirmId === b.id;
            const isRec = b.actionValue === 'wispr-toggle' && wisprRecording;
            return (
              <button
                key={b.id}
                type="button"
                draggable={editMode}
                onDragStart={() => {
                  dragIdxRef.current = idx;
                }}
                onDragOver={(e) => {
                  if (editMode) e.preventDefault();
                }}
                onDrop={() => {
                  if (editMode) moveButton(dragIdxRef.current, idx);
                }}
                onClick={() => {
                  if (editMode) {
                    cycleTileSize(b.id);
                    return;
                  }
                  triggerAction(b.actionValue, {
                    buttonId: b.id,
                    actionType: b.actionType,
                    confirm: b.confirm,
                    label: b.label,
                  });
                }}
                className={`relative rounded-2xl p-2 flex flex-col items-center justify-center gap-1.5 transition active:scale-95 ${
                  SIZE_CLASSES[b.size || '1x1']
                } ${getTileClasses(b.color, settings.appSkin)} ${
                  isRec ? 'ring-2 ring-red-400 animate-pulse' : ''
                } ${editMode ? 'ring-2 ring-amber-400/80' : ''}`}
              >
                {editMode && (
                  <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded bg-black/75 text-amber-300 text-[9px] font-mono">
                    {b.size || '1x1'}
                  </span>
                )}
                <BrandIcon
                  name={b.icon}
                  className={b.size === '2x2' ? 'w-9 h-9' : 'w-6 h-6'}
                  isPlaying={isPlaying}
                />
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

      {/* Floating Overlay Dial (renders above everything, draggable anywhere) */}
      {dialMode === 'floating' && dialNode}

      {/* Compact Toast / Edit Hint */}
      {(toast || editMode) && (
        <div className="fixed bottom-2 left-1/2 -translate-x-1/2 z-40 px-3 py-1 rounded-full bg-black/85 border border-zinc-700 text-zinc-100 text-[11px] font-medium shadow-lg pointer-events-none">
          {editMode ? 'Edit Mode: Tap a tile to resize (1x1 -> 2x2) or drag to reorder' : toast}
        </div>
      )}

      {showSettings && (
        <SettingsModal
          settings={settings}
          onSave={saveSettings}
          onReset={resetSettings}
          onTestHook={() => fetch('/api/claude-test', { method: 'POST' }).catch(() => {})}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}
