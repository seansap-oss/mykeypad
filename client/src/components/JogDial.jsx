import React, { useRef, useState } from 'react';
import {
  Play,
  Pause,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Move,
  X,
  Menu,
  Star,
  Clock,
  LayoutGrid,
} from 'lucide-react';
import { DIAL_SKINS } from '../skins';

const CORNER_STYLES = {
  red: {
    idle: 'border-rose-500/70 bg-rose-950/55 text-rose-300 shadow-[0_0_14px_rgba(244,63,94,0.28)]',
    active: 'border-rose-400 bg-rose-600/80 text-white shadow-[0_0_20px_rgba(244,63,94,0.7)]',
  },
  green: {
    idle: 'border-emerald-500/70 bg-emerald-950/55 text-emerald-300 shadow-[0_0_14px_rgba(16,185,129,0.28)]',
    active: 'border-emerald-400 bg-emerald-500/85 text-black shadow-[0_0_20px_rgba(16,185,129,0.75)]',
  },
  blue: {
    idle: 'border-sky-500/70 bg-sky-950/55 text-sky-300 shadow-[0_0_14px_rgba(14,165,233,0.28)]',
    active: 'border-sky-400 bg-sky-500/85 text-black shadow-[0_0_20px_rgba(14,165,233,0.75)]',
  },
  pink: {
    idle: 'border-pink-500/70 bg-pink-950/55 text-pink-300 shadow-[0_0_14px_rgba(236,72,153,0.28)]',
    active: 'border-pink-400 bg-pink-500/85 text-black shadow-[0_0_20px_rgba(236,72,153,0.75)]',
  },
  cyan: {
    idle: 'border-cyan-500/70 bg-cyan-950/55 text-cyan-300 shadow-[0_0_14px_rgba(6,182,212,0.28)]',
    active: 'border-cyan-400 bg-cyan-500/85 text-black shadow-[0_0_20px_rgba(6,182,212,0.75)]',
  },
  amber: {
    idle: 'border-amber-500/70 bg-amber-950/55 text-amber-300 shadow-[0_0_14px_rgba(245,158,11,0.28)]',
    active: 'border-amber-400 bg-amber-500/85 text-black shadow-[0_0_20px_rgba(245,158,11,0.75)]',
  },
  purple: {
    idle: 'border-purple-500/70 bg-purple-950/55 text-purple-300 shadow-[0_0_14px_rgba(168,85,247,0.28)]',
    active: 'border-purple-400 bg-purple-500/85 text-white shadow-[0_0_20px_rgba(168,85,247,0.75)]',
  },
};

function CornerIcon({ action, className = 'w-4 h-4' }) {
  if (action === 'toggle-drawer') return <Menu className={className} />;
  if (action === 'toggle-favorites') return <Star className={className} />;
  if (action === 'toggle-timeline') return <Clock className={className} />;
  return <LayoutGrid className={className} />;
}

export default function JogDial({
  dialConfig,
  dialSkinId,
  volume,
  isPlaying,
  onVolumeChange,
  onTriggerAction,
  onSeekBy,
  onUpdateDial,
  showCornerArcs = false,
  cornerButtons = null,
  cornerStates = {},
  onCornerPress = () => {},
}) {
  const skin = DIAL_SKINS.find((s) => s.id === dialSkinId) || DIAL_SKINS[0];
  const dialRef = useRef(null);
  const dragRef = useRef({ mode: null, lastAngle: 0, startX: 0, startY: 0, tabAccum: 0, moved: false });
  const moveRef = useRef({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });
  const seekComboRef = useRef({ dir: 0, count: 0, lastAt: 0 });
  const holdTimerRef = useRef(null);
  const holdIntervalRef = useRef(null);

  const [feedback, setFeedback] = useState('');
  const [isDraggingFloat, setIsDraggingFloat] = useState(false);
  const [overHideZone, setOverHideZone] = useState(false);

  const size = Math.max(136, Math.min(260, Number(dialConfig.size) || 192));
  const opacity = Math.max(0.25, Math.min(1, (Number(dialConfig.opacity) || 96) / 100));
  const sensitivity = Number(dialConfig.sensitivity) || 1.0;

  const radius = size / 2;
  const strokeW = Math.max(7, Math.round(size * 0.055));
  const arcR = radius - strokeW / 2 - 2;
  const circumference = 2 * Math.PI * arcR;
  const dashOffset = circumference * (1 - volume / 100);
  const centerSize = Math.round(size * 0.40);

  function flash(msg) {
    setFeedback(msg);
    setTimeout(() => setFeedback((curr) => (curr === msg ? '' : curr)), 1100);
  }

  // Progressive seek: 1st tap = 5s, rapid 2nd tap = 7s, 3rd+ tap = 10s; hold = continuous fast skip
  function fireProgressiveSeek(dir) {
    const now = Date.now();
    const combo = seekComboRef.current;
    if (combo.dir === dir && now - combo.lastAt < 950) {
      combo.count += 1;
    } else {
      combo.dir = dir;
      combo.count = 1;
    }
    combo.lastAt = now;

    const secs = combo.count === 1 ? 5 : combo.count === 2 ? 7 : 10;
    const delta = dir * secs;
    if (navigator.vibrate) navigator.vibrate(14);
    flash(`${delta > 0 ? '+' : ''}${delta}s`);
    if (onSeekBy) onSeekBy(delta);
    else onTriggerAction(dir > 0 ? 'seek-fwd-5' : 'seek-back-5');
  }

  function startDirectionHold(dir, e) {
    e.stopPropagation();
    clearTimeout(holdTimerRef.current);
    clearInterval(holdIntervalRef.current);
    let heldFired = false;

    holdTimerRef.current = setTimeout(() => {
      heldFired = true;
      flash(dir > 0 ? 'Fast +10s >>' : '<< Fast -10s');
      if (onSeekBy) onSeekBy(dir * 10);
      holdIntervalRef.current = setInterval(() => {
        if (navigator.vibrate) navigator.vibrate(10);
        if (onSeekBy) onSeekBy(dir * 10);
      }, 420);
    }, 360);

    const stopHold = () => {
      clearTimeout(holdTimerRef.current);
      clearInterval(holdIntervalRef.current);
      window.removeEventListener('pointerup', stopHold);
      window.removeEventListener('pointercancel', stopHold);
      if (!heldFired) fireProgressiveSeek(dir);
    };
    window.addEventListener('pointerup', stopHold);
    window.addEventListener('pointercancel', stopHold);
  }

  function getAngle(clientX, clientY) {
    const rect = dialRef.current.getBoundingClientRect();
    return Math.atan2(clientY - (rect.top + rect.height / 2), clientX - (rect.left + rect.width / 2)) * (180 / Math.PI);
  }

  function handleOuterPointerDown(e) {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      mode: 'ring',
      lastAngle: getAngle(e.clientX, e.clientY),
      startX: e.clientX,
      startY: e.clientY,
      tabAccum: 0,
      moved: false,
    };
  }

  function handleOuterPointerMove(e) {
    const st = dragRef.current;
    if (st.mode !== 'ring') return;
    const ang = getAngle(e.clientX, e.clientY);
    let diff = ang - st.lastAngle;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    st.lastAngle = ang;
    if (Math.abs(diff) < 1) return;
    st.moved = true;

    if (dialConfig.rotateAction === 'tabs') {
      st.tabAccum += diff * sensitivity;
      if (st.tabAccum >= 38) {
        st.tabAccum = 0;
        onTriggerAction('tab-next');
      } else if (st.tabAccum <= -38) {
        st.tabAccum = 0;
        onTriggerAction('tab-prev');
      }
    } else {
      const nextVol = Math.max(0, Math.min(100, Math.round(volume + diff * 0.34 * sensitivity)));
      if (nextVol !== volume) onVolumeChange(nextVol);
    }
  }

  function handleOuterPointerUp() {
    dragRef.current.mode = null;
  }

  function checkHideZone(clientX, clientY) {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight - 54;
    return Math.hypot(clientX - cx, clientY - cy) < 68;
  }

  function handleFloatDragDown(e) {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingFloat(true);
    moveRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: dialConfig.floatX || 20,
      origY: dialConfig.floatY || 72,
    };
  }

  function handleFloatDragMove(e) {
    if (!moveRef.current.active) return;
    const nextX = Math.max(4, Math.min(window.innerWidth - size - 4, moveRef.current.origX + (e.clientX - moveRef.current.startX)));
    const nextY = Math.max(40, Math.min(window.innerHeight - size - 4, moveRef.current.origY + (e.clientY - moveRef.current.startY)));
    setOverHideZone(checkHideZone(e.clientX, e.clientY));
    onUpdateDial({ floatX: Math.round(nextX), floatY: Math.round(nextY) }, false);
  }

  function handleFloatDragUp(e) {
    if (!moveRef.current.active) return;
    moveRef.current.active = false;
    const shouldHide = checkHideZone(e.clientX, e.clientY);
    setIsDraggingFloat(false);
    setOverHideZone(false);
    if (shouldHide) {
      if (navigator.vibrate) navigator.vibrate(40);
      onUpdateDial({ mode: 'collapsed' }, true);
    } else {
      onUpdateDial({}, true);
    }
  }

  const isFloating = dialConfig.mode === 'floating';
  const wrapperStyle = isFloating
    ? { position: 'fixed', left: `${dialConfig.floatX || 20}px`, top: `${dialConfig.floatY || 72}px`, zIndex: 40, opacity, touchAction: 'none' }
    : { position: 'relative', opacity, touchAction: 'none' };

  function renderCorner(slotKey, posClass) {
    if (!showCornerArcs || !cornerButtons?.[slotKey]) return null;
    const cfg = cornerButtons[slotKey];
    const palette = CORNER_STYLES[cfg.color] || CORNER_STYLES.cyan;
    const isActive = Boolean(cornerStates[slotKey]);
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (navigator.vibrate) navigator.vibrate(15);
          onCornerPress(slotKey, cfg);
        }}
        className={`absolute ${posClass} z-20 w-12 h-11 rounded-2xl border-2 flex flex-col items-center justify-center gap-0.5 transition active:scale-90 backdrop-blur-md ${
          isActive ? palette.active : palette.idle
        }`}
      >
        <CornerIcon action={cfg.action} className="w-4 h-4" />
        <span className="text-[8px] font-extrabold tracking-wider leading-none uppercase">{cfg.label}</span>
      </button>
    );
  }

  const padBoxSize = showCornerArcs ? size + 46 : size;

  return (
    <>
      <div style={wrapperStyle} className="flex flex-col items-center justify-center select-none pointer-events-auto">
        {isFloating && (
          <button
            type="button"
            onPointerDown={handleFloatDragDown}
            onPointerMove={handleFloatDragMove}
            onPointerUp={handleFloatDragUp}
            className="mb-1 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-900/90 border border-cyan-400/40 text-[10px] text-cyan-200 shadow-lg cursor-grab active:cursor-grabbing"
          >
            <Move className="w-3 h-3" /> Drag / Hide
          </button>
        )}

        <div
          style={{ width: `${padBoxSize}px`, height: `${padBoxSize}px` }}
          className="relative flex items-center justify-center"
        >
          {/* 4 Color-Coded Sculpted Corner Buttons around the Jog Dial */}
          {renderCorner('topLeft', 'top-0 left-0 rounded-br-3xl')}
          {renderCorner('topRight', 'top-0 right-0 rounded-bl-3xl')}
          {renderCorner('bottomLeft', 'bottom-0 left-0 rounded-tr-3xl')}
          {renderCorner('bottomRight', 'bottom-0 right-0 rounded-tl-3xl')}

          {/* Outer Rotary Volume Ring + Inner 4-Way Seek/Cursor Pad */}
          <div
            ref={dialRef}
            onPointerDown={handleOuterPointerDown}
            onPointerMove={handleOuterPointerMove}
            onPointerUp={handleOuterPointerUp}
            style={{
              width: `${size}px`,
              height: `${size}px`,
              background: skin.outerBg,
              borderRadius: '9999px',
              border: dialSkinId === 'cartoon' ? '4px solid #000' : '2px solid rgba(255,255,255,0.2)',
              boxShadow:
                dialSkinId === 'cartoon'
                  ? '5px 5px 0px #000'
                  : '0 14px 36px rgba(0,0,0,0.6), inset 0 2px 6px rgba(255,255,255,0.22)',
            }}
            className="relative flex items-center justify-center cursor-pointer backdrop-blur-md"
          >
            {/* Glowing Rotary Volume Ring (KEPT!) */}
            <svg className="absolute inset-0 -rotate-90 pointer-events-none" width={size} height={size}>
              <circle cx={radius} cy={radius} r={arcR} stroke="rgba(255,255,255,0.12)" strokeWidth={strokeW} fill="none" />
              <circle
                cx={radius}
                cy={radius}
                r={arcR}
                stroke={skin.ring}
                strokeWidth={strokeW}
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>

            {/* Inner 4-Way Clickable Buttons (Up / Down / Left Seek / Right Seek) */}
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                if (navigator.vibrate) navigator.vibrate(12);
                const act = dialConfig.swipeUp || 'volume-up';
                flash(act === 'volume-up' ? 'Vol +' : 'Up');
                onTriggerAction(act);
              }}
              aria-label="Dial Up"
              className="absolute top-[11%] left-1/2 -translate-x-1/2 w-12 h-8 rounded-full flex items-center justify-center text-cyan-200/85 hover:bg-white/10 active:scale-90"
            >
              <ChevronUp className="w-4 h-4" />
            </button>

            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                if (navigator.vibrate) navigator.vibrate(12);
                const act = dialConfig.swipeDown || 'volume-down';
                flash(act === 'volume-down' ? 'Vol -' : 'Down');
                onTriggerAction(act);
              }}
              aria-label="Dial Down"
              className="absolute bottom-[11%] left-1/2 -translate-x-1/2 w-12 h-8 rounded-full flex items-center justify-center text-cyan-200/85 hover:bg-white/10 active:scale-90"
            >
              <ChevronDown className="w-4 h-4" />
            </button>

            <button
              type="button"
              onPointerDown={(e) => startDirectionHold(-1, e)}
              aria-label="Rewind 5s / 7s / Hold Fast"
              className="absolute left-[9%] top-1/2 -translate-y-1/2 w-11 h-12 rounded-full flex flex-col items-center justify-center text-cyan-200 hover:bg-white/10 active:scale-90"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="text-[8px] font-bold opacity-75 leading-none">-5s</span>
            </button>

            <button
              type="button"
              onPointerDown={(e) => startDirectionHold(1, e)}
              aria-label="Fast Forward 5s / 7s / Hold Fast"
              className="absolute right-[9%] top-1/2 -translate-y-1/2 w-11 h-12 rounded-full flex flex-col items-center justify-center text-cyan-200 hover:bg-white/10 active:scale-90"
            >
              <ChevronRight className="w-4 h-4" />
              <span className="text-[8px] font-bold opacity-75 leading-none">+5s</span>
            </button>

            {/* Center Play/Pause + Live Volume % */}
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                if (navigator.vibrate) navigator.vibrate(18);
                onTriggerAction(dialConfig.centerAction || 'media-play-pause');
              }}
              style={{
                width: `${centerSize}px`,
                height: `${centerSize}px`,
                background: skin.centerBg,
                color: skin.text,
                border: dialSkinId === 'cartoon' ? '3px solid #000' : '1.5px solid rgba(56,189,248,0.45)',
              }}
              className="rounded-full flex flex-col items-center justify-center shadow-inner active:scale-95 transition z-10"
            >
              {isPlaying ? (
                <Pause style={{ width: Math.round(centerSize * 0.34), height: Math.round(centerSize * 0.34) }} />
              ) : (
                <Play style={{ width: Math.round(centerSize * 0.34), height: Math.round(centerSize * 0.34) }} className="ml-0.5" />
              )}
              <span style={{ fontSize: Math.max(10, Math.round(centerSize * 0.19)) }} className="font-bold tabular-nums leading-none mt-1">
                {volume}%
              </span>
            </button>
          </div>

          {feedback && (
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 z-30 px-2.5 py-0.5 rounded-full bg-black/90 border border-cyan-400/50 text-cyan-200 text-[10px] font-bold shadow-lg pointer-events-none">
              {feedback}
            </div>
          )}
        </div>
      </div>

      {/* Android-style bottom-center Drop-to-Hide target while dragging floating dial */}
      {isDraggingFloat && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 pointer-events-none flex flex-col items-center gap-1">
          <div
            className={`w-14 h-14 rounded-full flex items-center justify-center border-2 transition-transform ${
              overHideZone
                ? 'bg-rose-600/90 border-rose-200 scale-125 text-white shadow-[0_0_25px_rgba(244,63,94,0.8)]'
                : 'bg-rose-950/75 border-rose-500/70 text-rose-300 backdrop-blur-md'
            }`}
          >
            <X className="w-6 h-6" />
          </div>
          <span className="text-[11px] font-semibold text-rose-200 bg-black/70 px-2 py-0.5 rounded-full">
            Drop to Hide
          </span>
        </div>
      )}
    </>
  );
}
