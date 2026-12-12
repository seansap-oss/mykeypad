import React, { useState } from 'react';
import { ChevronDown, SkipBack, SkipForward } from 'lucide-react';

function fmtTime(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function MediaTimeline({ media, onSeekTo, onSeekBy, onHide, compact = false }) {
  const [draggingVal, setDraggingVal] = useState(null);

  const duration = Math.max(0, Number(media?.duration) || 0);
  const current = draggingVal !== null ? draggingVal : Math.max(0, Number(media?.currentTime) || 0);
  const isSynced = Boolean(media?.connected && duration > 0);
  const pct = duration > 0 ? Math.min(100, Math.max(0, (current / duration) * 100)) : 0;

  return (
    <div
      className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-2xl bg-slate-950/92 border border-cyan-500/35 shadow-[0_0_24px_rgba(6,182,212,0.16)] backdrop-blur-md ${
        compact ? 'text-[10px]' : 'text-[11px]'
      }`}
    >
      <button
        type="button"
        onClick={() => onSeekBy(-5)}
        className="px-2 py-1 rounded-xl bg-slate-900 border border-slate-700 text-cyan-300 font-bold inline-flex items-center gap-1 active:scale-95 shrink-0"
      >
        <SkipBack className="w-3 h-3" /> -5s
      </button>

      <div className="font-mono text-cyan-200 tabular-nums shrink-0 whitespace-nowrap">
        {isSynced ? `${fmtTime(current)} / ${fmtTime(duration)}` : media?.source || 'PC Seek'}
      </div>

      <div className="relative flex-1 flex items-center h-6">
        <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 transition-[width] duration-150"
            style={{ width: `${isSynced ? pct : 0}%` }}
          />
        </div>
        <input
          type="range"
          min={0}
          max={isSynced ? Math.floor(duration) : 100}
          value={isSynced ? Math.floor(current) : 0}
          disabled={!isSynced}
          onChange={(e) => setDraggingVal(Number(e.target.value))}
          onPointerUp={(e) => {
            if (isSynced) onSeekTo(Number(e.currentTarget.value));
            setDraggingVal(null);
          }}
          onTouchEnd={(e) => {
            if (isSynced) onSeekTo(Number(e.currentTarget.value));
            setDraggingVal(null);
          }}
          aria-label="Media Timeline Scrubber"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        />
        {isSynced && (
          <div
            className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-cyan-300 border-2 border-slate-950 shadow-[0_0_12px_rgba(34,211,238,0.9)]"
            style={{ left: `${pct}%` }}
          />
        )}
      </div>

      <button
        type="button"
        onClick={() => onSeekBy(5)}
        className="px-2 py-1 rounded-xl bg-slate-900 border border-slate-700 text-cyan-300 font-bold inline-flex items-center gap-1 active:scale-95 shrink-0"
      >
        +5s <SkipForward className="w-3 h-3" />
      </button>

      <button
        type="button"
        onClick={onHide}
        aria-label="Hide Timeline"
        className="px-2 py-1 rounded-xl bg-slate-900/90 border border-slate-700 text-slate-300 inline-flex items-center gap-0.5 active:scale-95 shrink-0"
      >
        <ChevronDown className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Hide</span>
      </button>
    </div>
  );
}
