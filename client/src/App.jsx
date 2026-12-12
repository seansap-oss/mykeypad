import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  SkipForward,
  SkipBack,
  VolumeX,
  Volume1,
  Volume2,
  Skull,
  Lock,
  Terminal,
  ShieldCheck,
  ShieldX,
  Moon,
  RotateCcw,
  Pause,
  Sparkles,
  Wifi,
  WifiOff,
} from 'lucide-react';

const FOCUS_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

function formatTime(totalSeconds) {
  const m = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const s = String(totalSeconds % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function isNightWindow(date) {
  const h = date.getHours();
  return h >= 23 || h < 6;
}

export default function App() {
  const [wsConnected, setWsConnected] = useState(false);
  const [hostname, setHostname] = useState('PC');
  const [pendingList, setPendingList] = useState([]);
  const [toast, setToast] = useState('');
  const [confirmAction, setConfirmAction] = useState(null);
  const [nightMode, setNightMode] = useState(() => isNightWindow(new Date()));
  const [now, setNow] = useState(() => new Date());

  const [mode, setMode] = useState('focus');
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_SECONDS);
  const [running, setRunning] = useState(false);
  const [taskLabel, setTaskLabel] = useState('Deep Work');

  const confirmTimerRef = useRef(null);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (navigator.vibrate) navigator.vibrate([150, 80, 150]);
          const nextMode = mode === 'focus' ? 'break' : 'focus';
          setMode(nextMode);
          setRunning(false);
          return nextMode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, mode]);

  useEffect(() => {
    let ws;
    let reconnectTimer;
    let alive = true;

    async function loadState() {
      try {
        const res = await fetch('/api/state');
        if (res.ok) {
          const data = await res.json();
          if (!alive) return;
          setHostname(data.hostname || 'PC');
          setPendingList(data.pending || []);
        }
      } catch {
        // Ignore initial fetch errors while reconnecting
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
          if (msg.type === 'hook:pending') {
            setPendingList((prev) => [msg.payload, ...prev.filter((x) => x.id !== msg.payload.id)]);
            setNightMode(false);
            if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
          } else if (msg.type === 'hook:resolved') {
            setPendingList((prev) => prev.filter((x) => x.id !== msg.payload.id));
          } else if (msg.type === 'claude:done') {
            setNightMode(false);
            showToast(msg.payload?.summary || 'Claude Code finished');
            if (navigator.vibrate) navigator.vibrate([80, 40, 80]);
          }
        } catch {
          // Ignore malformed WS packets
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
    setTimeout(() => setToast((curr) => (curr === msg ? '' : curr)), 2600);
  }

  async function runOsAction(action, { requiresConfirm = false, label = '' } = {}) {
    if (requiresConfirm && confirmAction !== action) {
      setConfirmAction(action);
      showToast(`Tap "${label}" again to confirm`);
      clearTimeout(confirmTimerRef.current);
      confirmTimerRef.current = setTimeout(() => setConfirmAction(null), 3000);
      return;
    }

    setConfirmAction(null);
    if (navigator.vibrate) navigator.vibrate(25);

    try {
      const res = await fetch(`/api/os/${action}`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.message || 'Action failed');
        return;
      }
      showToast(data.detail || `${action} sent`);
    } catch {
      showToast('PC unreachable');
    }
  }

  async function sendDecision(id, decision) {
    if (navigator.vibrate) navigator.vibrate(decision === 'allow' ? [30, 30, 30] : 60);
    setPendingList((prev) => prev.filter((x) => x.id !== id));
    try {
      await fetch('/api/claude-decide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, decision }),
      });
      showToast(decision === 'allow' ? 'Approved' : 'Denied');
    } catch {
      showToast('Failed to send decision');
    }
  }

  async function triggerTestHook() {
    if (navigator.vibrate) navigator.vibrate(20);
    try {
      await fetch('/api/claude-test', { method: 'POST' });
    } catch {
      showToast('PC unreachable');
    }
  }

  const totalForMode = mode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS;
  const progress = useMemo(() => (totalForMode - secondsLeft) / totalForMode, [secondsLeft, totalForMode]);
  const circumference = 2 * Math.PI * 44;
  const strokeDashoffset = circumference * (1 - progress);

  const activeRequest = pendingList[0];

  if (nightMode) {
    return (
      <button
        type="button"
        onClick={() => setNightMode(false)}
        className="min-h-dvh w-full bg-black flex flex-col items-center justify-center px-6 text-center select-none"
      >
        <div className="text-6xl font-light tracking-tight text-zinc-700 tabular-nums">
          {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
        <div className="mt-3 text-xs uppercase tracking-[0.25em] text-zinc-800">
          {hostname} • {wsConnected ? 'Live' : 'Offline'}
        </div>
        <div className="mt-10 text-xs text-zinc-800">Tap anywhere to wake My Keypad</div>
      </button>
    );
  }

  return (
    <div className="min-h-dvh w-full bg-black text-zinc-100 flex flex-col max-w-md mx-auto px-4 pt-4 pb-6 gap-4">
      <header className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-base font-semibold tracking-tight whitespace-nowrap text-white">
            My Keypad
          </span>
          <span className="text-xs text-zinc-500 truncate hidden sm:inline">• {hostname}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
              wsConnected
                ? 'bg-emerald-950/50 text-emerald-400 border-emerald-800/60'
                : 'bg-rose-950/50 text-rose-400 border-rose-800/60'
            }`}
          >
            {wsConnected ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            {wsConnected ? 'Live' : 'Offline'}
          </span>

          <button
            type="button"
            onClick={() => setNightMode(true)}
            aria-label="OLED Night Clock"
            className="p-2 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 active:scale-95"
          >
            <Moon className="w-4 h-4" />
          </button>
        </div>
      </header>

      {activeRequest ? (
        <section className="rounded-2xl bg-zinc-950 border border-amber-500/60 p-4 shadow-[0_0_30px_rgba(245,158,11,0.12)]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
              Claude Code • {activeRequest.toolName}
            </span>
            {pendingList.length > 1 && (
              <span className="text-xs text-zinc-400">+{pendingList.length - 1} waiting</span>
            )}
          </div>
          <pre className="text-xs font-mono text-zinc-200 bg-black/80 border border-zinc-800 rounded-xl p-3 overflow-x-auto whitespace-pre-wrap break-all max-h-28">
            {activeRequest.commandPreview}
          </pre>
          <div className="grid grid-cols-2 gap-3 mt-3">
            <button
              type="button"
              onClick={() => sendDecision(activeRequest.id, 'deny')}
              className="flex items-center justify-center gap-2 py-3 rounded-xl bg-rose-950/80 border border-rose-700/70 text-rose-200 font-semibold text-sm active:scale-95 transition"
            >
              <ShieldX className="w-4 h-4" />
              Deny
            </button>
            <button
              type="button"
              onClick={() => sendDecision(activeRequest.id, 'allow')}
              className="flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-600 text-black font-semibold text-sm active:scale-95 transition"
            >
              <ShieldCheck className="w-4 h-4" />
              Allow
            </button>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl bg-zinc-950 border border-zinc-900 px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-zinc-300">Claude Code Hook Ready</p>
            <p className="text-[11px] text-zinc-500 truncate">Waiting for permission requests</p>
          </div>
          <button
            type="button"
            onClick={triggerTestHook}
            className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 active:scale-95"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Test Hook
          </button>
        </section>
      )}

      <section className="rounded-2xl bg-zinc-950 border border-zinc-900 p-4 flex items-center justify-between gap-4">
        <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
          <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="44" stroke="#18181b" strokeWidth="6" fill="none" />
            <circle
              cx="50"
              cy="50"
              r="44"
              stroke={mode === 'focus' ? '#10b981' : '#38bdf8'}
              strokeWidth="6"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
            />
          </svg>
          <span className="absolute text-lg font-semibold tabular-nums">
            {formatTime(secondsLeft)}
          </span>
        </div>

        <div className="flex-1 min-w-0 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-zinc-400">
              {mode === 'focus' ? 'Focus Sprint' : 'Break'}
            </span>
            <button
              type="button"
              onClick={() => {
                const next = mode === 'focus' ? 'break' : 'focus';
                setMode(next);
                setRunning(false);
                setSecondsLeft(next === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS);
              }}
              className="text-[11px] text-zinc-400 underline underline-offset-2"
            >
              Switch
            </button>
          </div>

          <input
            type="text"
            value={taskLabel}
            onChange={(e) => setTaskLabel(e.target.value)}
            aria-label="Current Focus Task"
            className="w-full bg-black border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
          />

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-medium active:scale-95"
            >
              {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {running ? 'Pause' : 'Start'}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setSecondsLeft(mode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS);
              }}
              aria-label="Reset Timer"
              className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 active:scale-95"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-3 gap-2.5">
        <MacroTile
          icon={<SkipBack className="w-5 h-5" />}
          label="Prev"
          onClick={() => runOsAction('media-prev')}
        />
        <MacroTile
          icon={<Play className="w-5 h-5" />}
          label="Play / Pause"
          accent="emerald"
          onClick={() => runOsAction('media-play-pause')}
        />
        <MacroTile
          icon={<SkipForward className="w-5 h-5" />}
          label="Next"
          onClick={() => runOsAction('media-next')}
        />
        <MacroTile
          icon={<Volume1 className="w-5 h-5" />}
          label="Vol -"
          onClick={() => runOsAction('volume-down')}
        />
        <MacroTile
          icon={<VolumeX className="w-5 h-5" />}
          label="Mute"
          onClick={() => runOsAction('volume-mute')}
        />
        <MacroTile
          icon={<Volume2 className="w-5 h-5" />}
          label="Vol +"
          onClick={() => runOsAction('volume-up')}
        />
        <MacroTile
          icon={<Terminal className="w-5 h-5" />}
          label="Terminal"
          onClick={() => runOsAction('open-terminal')}
        />
        <MacroTile
          icon={<Skull className="w-5 h-5" />}
          label={confirmAction === 'kill-active' ? 'Confirm Kill' : 'Kill App'}
          accent={confirmAction === 'kill-active' ? 'rose' : 'default'}
          onClick={() => runOsAction('kill-active', { requiresConfirm: true, label: 'Kill App' })}
        />
        <MacroTile
          icon={<Lock className="w-5 h-5" />}
          label={confirmAction === 'lock-pc' ? 'Confirm Lock' : 'Lock PC'}
          accent={confirmAction === 'lock-pc' ? 'amber' : 'default'}
          onClick={() => runOsAction('lock-pc', { requiresConfirm: true, label: 'Lock PC' })}
        />
      </section>

      <footer className="mt-auto pt-1 flex items-center justify-between text-xs text-zinc-500">
        <span className="truncate">{toast || 'Ready on local Wi-Fi'}</span>
        <span className="tabular-nums shrink-0">
          {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </footer>
    </div>
  );
}

function MacroTile({ icon, label, onClick, accent = 'default' }) {
  const styles = {
    default: 'bg-zinc-950 border-zinc-800/90 text-zinc-200',
    emerald: 'bg-emerald-950/35 border-emerald-800/60 text-emerald-300',
    rose: 'bg-rose-950/60 border-rose-700 text-rose-200',
    amber: 'bg-amber-950/50 border-amber-700 text-amber-200',
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`aspect-square rounded-2xl border flex flex-col items-center justify-center gap-2 p-2 active:scale-95 transition select-none ${styles[accent]}`}
    >
      {icon}
      <span className="text-[11px] font-medium leading-tight text-center">{label}</span>
    </button>
  );
}
