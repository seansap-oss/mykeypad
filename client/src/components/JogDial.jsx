import React, { useRef, useState } from 'react';
import { Play, Pause, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Move } from 'lucide-react';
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
  const dragRef = useRef({ mode: null, lastAngle: 0, startX: 0, startY: 0, moved: false, tabAccum: 0 });
  const moveRef = useRef({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });
  const [swipeFeedback, setSwipeFeedback] = useState('');

  const size = Math.max(110, Math.min(260, Number(dialConfig.size) || 184));
  const opacity = Math.max(0.25, Math.min(1, (Number(dialConfig.opacity) || 92) / 100));
  const sensitivity = Number(dialConfig.sensitivity) || 1.0;

  const radius = size / 2;
  const strokeW = Math.max(6, Math.round(size * 0.055));
  const arcR = radius - strokeW - 4;
  const circumference = 2 * Math.PI * arcR;
  const dashOffset = circumference * (1 - volume / 100);
  const centerSize = Math.round(size * 0.44);

  function getAngle(clientX, clientY) {
    const rect = dialRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return Math.atan2(clientY - cy, clientX - cx) * (180 / Math.PI);
  }

  function handleRingPointerDown(e) {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = dialRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dist = Math.hypot(e.clientX - cx, e.clientY - cy);

    if (dist <= centerSize / 2) {
      dragRef.current = { mode: 'center', startX: e.clientX, startY: e.clientY, moved: false };
    } else {
      dragRef.current = {
        mode: 'ring',
        lastAngle: getAngle(e.clientX, e.clientY),
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
        tabAccum: 0,
      };
    }
  }

  function handleRingPointerMove(e) {
    const st = dragRef.current;
    if (!st.mode) return;

    if (st.mode === 'ring') {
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
        const deltaVol = diff * 0.32 * sensitivity;
        const nextVol = Math.max(0, Math.min(100, Math.round(volume + deltaVol)));
        if (nextVol !== volume) {
          onVolumeChange(nextVol);
        }
      }
    }
  }

  function handleRingPointerUp(e) {
    const st = dragRef.current;
    if (!st.mode) return;

    if (st.mode === 'center') {
      const dx = e.clientX - st.startX;
      const dy = e.clientY - st.startY;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);

      if (Math.max(absX, absY) >= 26) {
        let dir = '';
        let act = '';
        if (absX > absY) {
          dir = dx > 0 ? 'Right' : 'Left';
          act = dx > 0 ? dialConfig.swipeRight : dialConfig.swipeLeft;
        } else {
          dir = dy > 0 ? 'Down' : 'Up';
          act = dy > 0 ? dialConfig.swipeDown : dialConfig.swipeUp;
        }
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

  function handleFloatDragDown(e) {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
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
    const nextY = Math.max(44, Math.min(window.innerHeight - size - 4, moveRef.current.origY + (e.clientY - moveRef.current.startY)));
    onUpdateDial({ floatX: Math.round(nextX), floatY: Math.round(nextY) }, false);
  }

  function handleFloatDragUp() {
    if (!moveRef.current.active) return;
    moveRef.current.active = false;
    onUpdateDial({}, true);
  }

  const isFloating = dialConfig.mode === 'floating';
  const wrapperStyle = isFloating
    ? {
        position: 'fixed',
        left: `${dialConfig.floatX || 20}px`,
        top: `${dialConfig.floatY || 72}px`,
        zIndex: 40,
        opacity,
        touchAction: 'none',
      }
    : {
        position: 'relative',
        opacity,
        touchAction: 'none',
      };

  return (
    <div style={wrapperStyle} className="flex flex-col items-center justify-center select-none pointer-events-auto">
      {isFloating && (
        <button
          type="button"
          onPointerDown={handleFloatDragDown}
          onPointerMove={handleFloatDragMove}
          onPointerUp={handleFloatDragUp}
          title="Drag Floating Dial"
          className="mb-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-zinc-900/90 border border-zinc-700 text-[10px] text-zinc-300 shadow-lg cursor-grab active:cursor-grabbing"
        >
          <Move className="w-3 h-3" />
          Drag Dial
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
          border: dialSkinId === 'cartoon' ? '4px solid #000' : '2px solid rgba(255,255,255,0.16)',
          boxShadow:
            dialSkinId === 'cartoon'
              ? '5px 5px 0px #000'
              : '0 14px 36px rgba(0,0,0,0.55), inset 0 2px 6px rgba(255,255,255,0.2)',
        }}
        className="relative flex items-center justify-center cursor-pointer"
      >
        <svg className="absolute inset-0 -rotate-90 pointer-events-none" width={size} height={size}>
          <circle
            cx={radius}
            cy={radius}
            r={arcR}
            stroke="rgba(255,255,255,0.12)"
            strokeWidth={strokeW}
            fill="none"
          />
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

        {/* Subtle 4-way swipe cues */}
        <ChevronUp className="absolute top-2.5 w-3.5 h-3.5 opacity-55 pointer-events-none" style={{ color: skin.text }} />
        <ChevronDown className="absolute bottom-2.5 w-3.5 h-3.5 opacity-55 pointer-events-none" style={{ color: skin.text }} />
        <ChevronLeft className="absolute left-2.5 w-3.5 h-3.5 opacity-55 pointer-events-none" style={{ color: skin.text }} />
        <ChevronRight className="absolute right-2.5 w-3.5 h-3.5 opacity-55 pointer-events-none" style={{ color: skin.text }} />

        {/* Proportional center button */}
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
          <span
            style={{ fontSize: Math.max(10, Math.round(centerSize * 0.19)) }}
            className="font-bold tabular-nums leading-none mt-1"
          >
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
  );
}
