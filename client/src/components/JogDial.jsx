import React, { useRef, useState } from 'react';
import { Play, Pause, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Move, X } from 'lucide-react';
import { DIAL_SKINS } from '../skins';

const ACTION_SHORT = {
  'media-play-pause': 'Play/Pause',
  'media-next': 'Next Track',
  'media-prev': 'Prev Track',
  'volume-mute': 'Mute',
  'tab-prev': 'Prev Tab',
  'tab-next': 'Next Tab',
  'wispr-toggle': 'Wispr',
  'hide-browsers': 'Boss Key',
};

export default function JogDial({
  dialConfig,
  dialSkinId,
  volume,
  isPlaying,
  onVolumeChange,
  onTriggerAction,
  onUpdateDial,
}) {
  const skin = DIAL_SKINS.find((s) => s.id === dialSkinId) || DIAL_SKINS[0];
  const dialRef = useRef(null);
  const dragRef = useRef({ mode: null, lastAngle: 0, startX: 0, startY: 0, tabAccum: 0 });
  const moveRef = useRef({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });
  const [swipeFeedback, setSwipeFeedback] = useState('');
  const [isDraggingFloat, setIsDraggingFloat] = useState(false);
  const [overHideZone, setOverHideZone] = useState(false);

  const size = Math.max(110, Math.min(260, Number(dialConfig.size) || 168));
  const opacity = Math.max(0.25, Math.min(1, (Number(dialConfig.opacity) || 88) / 100));
  const sensitivity = Number(dialConfig.sensitivity) || 1.0;

  const radius = size / 2;
  const strokeW = Math.max(6, Math.round(size * 0.055));
  const arcR = radius - strokeW - 4;
  const circumference = 2 * Math.PI * arcR;
  const dashOffset = circumference * (1 - volume / 100);
  const centerSize = Math.round(size * 0.44);

  function getAngle(clientX, clientY) {
    const rect = dialRef.current.getBoundingClientRect();
    return Math.atan2(clientY - (rect.top + rect.height / 2), clientX - (rect.left + rect.width / 2)) * (180 / Math.PI);
  }

  function handleRingPointerDown(e) {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = dialRef.current.getBoundingClientRect();
    const dist = Math.hypot(e.clientX - (rect.left + rect.width / 2), e.clientY - (rect.top + rect.height / 2));

    if (dist <= centerSize / 2) {
      dragRef.current = { mode: 'center', startX: e.clientX, startY: e.clientY };
    } else {
      dragRef.current = { mode: 'ring', lastAngle: getAngle(e.clientX, e.clientY), startX: e.clientX, startY: e.clientY, tabAccum: 0 };
    }
  }

  function handleRingPointerMove(e) {
    const st = dragRef.current;
    if (st.mode !== 'ring') return;
    const ang = getAngle(e.clientX, e.clientY);
    let diff = ang - st.lastAngle;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    st.lastAngle = ang;
    if (Math.abs(diff) < 1) return;

    if (dialConfig.rotateAction === 'tabs') {
      st.tabAccum += diff * sensitivity;
      if (st.tabAccum >= 38) { st.tabAccum = 0; onTriggerAction('tab-next'); }
      else if (st.tabAccum <= -38) { st.tabAccum = 0; onTriggerAction('tab-prev'); }
    } else {
      const nextVol = Math.max(0, Math.min(100, Math.round(volume + diff * 0.32 * sensitivity)));
      if (nextVol !== volume) onVolumeChange(nextVol);
    }
  }

  function handleRingPointerUp(e) {
    const st = dragRef.current;
    if (!st.mode) return;
    if (st.mode === 'center') {
      const dx = e.clientX - st.startX;
      const dy = e.clientY - st.startY;
      if (Math.max(Math.abs(dx), Math.abs(dy)) >= 26) {
        const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'Right' : 'Left') : (dy > 0 ? 'Down' : 'Up');
        const act = Math.abs(dx) > Math.abs(dy)
          ? (dx > 0 ? dialConfig.swipeRight : dialConfig.swipeLeft)
          : (dy > 0 ? dialConfig.swipeDown : dialConfig.swipeUp);
        if (act) {
          setSwipeFeedback(`${dir}: ${ACTION_SHORT[act] || act}`);
          setTimeout(() => setSwipeFeedback(''), 1200);
          onTriggerAction(act);
        }
      } else {
        onTriggerAction(dialConfig.centerAction || 'media-play-pause');
      }
    }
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
          ref={dialRef}
          onPointerDown={handleRingPointerDown}
          onPointerMove={handleRingPointerMove}
          onPointerUp={handleRingPointerUp}
          style={{
            width: `${size}px`,
            height: `${size}px`,
            background: skin.outerBg,
            borderRadius: '9999px',
            border: dialSkinId === 'cartoon' ? '4px solid #000' : '2px solid rgba(255,255,255,0.2)',
            boxShadow:
              dialSkinId === 'cartoon'
                ? '5px 5px 0px #000'
                : '0 14px 36px rgba(0,0,0,0.55), inset 0 2px 6px rgba(255,255,255,0.22)',
          }}
          className="relative flex items-center justify-center cursor-pointer backdrop-blur-md"
        >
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

          <ChevronUp className="absolute top-2 w-3.5 h-3.5 opacity-55 pointer-events-none" style={{ color: skin.text }} />
          <ChevronDown className="absolute bottom-2 w-3.5 h-3.5 opacity-55 pointer-events-none" style={{ color: skin.text }} />
          <ChevronLeft className="absolute left-2 w-3.5 h-3.5 opacity-55 pointer-events-none" style={{ color: skin.text }} />
          <ChevronRight className="absolute right-2 w-3.5 h-3.5 opacity-55 pointer-events-none" style={{ color: skin.text }} />

          <div
            style={{
              width: `${centerSize}px`,
              height: `${centerSize}px`,
              background: skin.centerBg,
              color: skin.text,
              border: dialSkinId === 'cartoon' ? '3px solid #000' : '1px solid rgba(255,255,255,0.2)',
            }}
            className="rounded-full flex flex-col items-center justify-center shadow-inner pointer-events-none"
          >
            {isPlaying ? (
              <Pause style={{ width: Math.round(centerSize * 0.34), height: Math.round(centerSize * 0.34) }} />
            ) : (
              <Play style={{ width: Math.round(centerSize * 0.34), height: Math.round(centerSize * 0.34) }} className="ml-0.5" />
            )}
            <span style={{ fontSize: Math.max(10, Math.round(centerSize * 0.19)) }} className="font-bold tabular-nums leading-none mt-1">
              {volume}%
            </span>
          </div>
        </div>

        {swipeFeedback && (
          <div className="mt-1 px-2 py-0.5 rounded-full bg-black/80 text-white text-[10px] font-medium">
            {swipeFeedback}
          </div>
        )}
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
