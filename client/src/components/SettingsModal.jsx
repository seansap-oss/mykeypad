import React, { useState } from 'react';
import { X, Plus, Trash2, RotateCcw, Save, Layers, Star } from 'lucide-react';
import { APP_SKINS, DIAL_SKINS, COLOR_PALETTE } from '../skins';
import BrandIcon from './BrandIcon';

const ACTION_OPTIONS = [
  { value: 'media-play-pause', label: 'Play / Pause' },
  { value: 'seek-back-5', label: 'Rewind -5s' },
  { value: 'seek-fwd-5', label: 'Fast Forward +5s' },
  { value: 'seek-back-10', label: 'Rewind -10s (J)' },
  { value: 'seek-fwd-10', label: 'Fast Forward +10s (L)' },
  { value: 'volume-up', label: 'Volume Up' },
  { value: 'volume-down', label: 'Volume Down' },
  { value: 'volume-mute', label: 'Audio Mute' },
  { value: 'key-up', label: 'Arrow Up' },
  { value: 'key-down', label: 'Arrow Down' },
  { value: 'key-left', label: 'Arrow Left' },
  { value: 'key-right', label: 'Arrow Right' },
  { value: 'key-enter', label: 'Enter / Approve' },
  { value: 'key-escape', label: 'Esc Key' },
  { value: 'claude-approve-quick', label: 'Claude Quick Approve' },
  { value: 'antigravity-approve', label: 'Antigravity Approve' },
  { value: 'wispr-toggle', label: 'Wispr Flow Rec/Stop' },
  { value: 'hide-browsers', label: 'Boss Key (Mute & Hide)' },
  { value: 'show-browsers', label: 'Show Browsers' },
  { value: 'tab-prev', label: 'Chrome Prev Tab' },
  { value: 'tab-next', label: 'Chrome Next Tab' },
  { value: 'chrome-close-tab', label: 'Chrome Close Tab' },
  { value: 'chrome-reopen-tab', label: 'Chrome Reopen Tab' },
  { value: 'screenshot', label: 'Screenshot (1x Full / 2x Snip)' },
  { value: 'app-youtube', label: 'YouTube' },
  { value: 'app-spotify', label: 'Spotify' },
  { value: 'app-whatsapp', label: 'WhatsApp' },
  { value: 'app-whatsapp-business', label: 'WhatsApp Business' },
  { value: 'app-calculator', label: 'Calculator' },
  { value: 'app-explorer', label: 'File Explorer' },
  { value: 'win-search', label: 'Windows Search' },
  { value: 'win-settings', label: 'Windows System Settings' },
  { value: 'app-photoshop', label: 'Photoshop' },
  { value: 'app-opencode', label: 'OpenCode' },
  { value: 'app-gemini-web', label: 'Gemini (Web)' },
  { value: 'app-gemini-app', label: 'Gemini APP' },
  { value: 'app-chatgpt', label: 'ChatGPT (Web)' },
  { value: 'app-codex-app', label: 'Codex APP' },
  { value: 'app-aistudio', label: 'Google AI Studio' },
  { value: 'app-google-flow', label: 'Google Flow' },
  { value: 'app-vscode', label: 'VS Code' },
  { value: 'app-antigravity', label: 'Antigravity' },
  { value: 'app-terminal', label: 'Terminal' },
];

const ICON_OPTIONS = [
  'claude', 'antigravity', 'wispr', 'whatsapp', 'whatsapp-business', 'chrome', 'youtube', 'spotify',
  'gemini', 'aistudio', 'flow', 'chatgpt', 'codex', 'opencode', 'photoshop', 'vscode', 'terminal',
  'calculator', 'explorer', 'win-search', 'win-settings', 'boss-key', 'escape', 'hide-browser',
  'show-browser', 'screenshot', 'mic-mute', 'play-pause', 'tab-prev', 'tab-next', 'lock', 'skull', 'globe', 'zap',
];

const CORNER_COLOR_OPTIONS = ['red', 'green', 'blue', 'pink', 'cyan', 'amber', 'purple'];
const CORNER_ACTION_OPTIONS = [
  { value: 'toggle-drawer', label: 'Toggle Top Menu Drawer' },
  { value: 'toggle-favorites', label: 'Toggle Favorites View' },
  { value: 'toggle-timeline', label: 'Toggle Media Timeline' },
  { value: 'toggle-categories', label: 'Toggle Categories Menu' },
  { value: 'open-settings', label: 'Open Settings Studio' },
  { value: 'toggle-edit', label: 'Toggle Edit / Resize Mode' },
  { value: 'toggle-theme', label: 'Toggle Night / Light Mode' },
  { value: 'hide-browsers', label: 'Boss Key (Mute & Hide)' },
  { value: 'wispr-toggle', label: 'Wispr Flow Rec/Stop' },
];

const CATEGORY_OPTIONS = [
  { value: 'ai', label: 'AI & Productivity' },
  { value: 'media', label: 'Media' },
  { value: 'coding', label: 'Coding & Terminal' },
  { value: 'system', label: 'Apps & System' },
];

export default function SettingsModal({ settings, onSave, onReset, onTestHook, onClose }) {
  const [tab, setTab] = useState('deck');
  const [draft, setDraft] = useState(() => JSON.parse(JSON.stringify(settings)));
  const [snapshotName, setSnapshotName] = useState('');
  const [chromeForm, setChromeForm] = useState({ letter: 'S', label: 'Chrome', profileDir: 'Default', color: 'blue' });
  const [newBtn, setNewBtn] = useState({
    label: '',
    badge: '',
    actionType: 'url',
    actionValue: 'https://',
    icon: 'globe',
    color: 'blue',
    size: '1x1',
    category: 'system',
    favorite: false,
  });

  const profiles = draft.versionProfiles || {};
  const profileList = Object.values(profiles);

  function commit(next) {
    setDraft(next);
    onSave(next);
  }

  function updateDial(patch) {
    commit({ ...draft, dial: { ...draft.dial, ...patch } });
  }

  function updateRoot(patch) {
    commit({ ...draft, ...patch });
  }

  function updateCorner(slotKey, patch) {
    commit({
      ...draft,
      cornerButtons: {
        ...draft.cornerButtons,
        [slotKey]: { ...(draft.cornerButtons?.[slotKey] || {}), ...patch },
      },
    });
  }

  function updateBossKey(patch) {
    commit({ ...draft, bossKey: { ...draft.bossKey, ...patch } });
  }

  function applyFullProfile(profile) {
    commit({
      ...draft,
      activeVersionProfile: profile.id,
      layoutMode: profile.layoutMode || draft.layoutMode,
      timelineStyle: profile.timelineStyle || draft.timelineStyle,
      appSkin: profile.appSkin || draft.appSkin,
      dialSkin: profile.dialSkin || draft.dialSkin,
      portraitCols: profile.portraitCols || draft.portraitCols,
      landscapeCols: profile.landscapeCols || draft.landscapeCols,
      showTop3: profile.showTop3 !== false,
      dial: { ...draft.dial, ...(profile.dial || {}) },
      buttons: JSON.parse(JSON.stringify(profile.buttons || draft.buttons)),
    });
  }

  function mixFromProfile(profileId, part) {
    const p = profiles[profileId];
    if (!p) return;
    if (part === 'buttons') commit({ ...draft, buttons: JSON.parse(JSON.stringify(p.buttons || [])) });
    else if (part === 'dial') commit({ ...draft, dial: { ...draft.dial, ...(p.dial || {}) } });
    else if (part === 'skin') commit({ ...draft, appSkin: p.appSkin || draft.appSkin, dialSkin: p.dialSkin || draft.dialSkin });
    else if (part === 'layout') commit({ ...draft, layoutMode: p.layoutMode || 'zero-header', timelineStyle: p.timelineStyle || 'full-width' });
  }

  function saveCurrentSnapshot(e) {
    e.preventDefault();
    const label = snapshotName.trim() || `Custom v${Object.keys(profiles).length + 1}`;
    const id = `custom-${Date.now()}`;
    const snap = {
      id,
      name: label,
      desc: `Saved mix (${draft.buttons.length} buttons, ${draft.layoutMode})`,
      layoutMode: draft.layoutMode,
      timelineStyle: draft.timelineStyle,
      appSkin: draft.appSkin,
      dialSkin: draft.dialSkin,
      portraitCols: draft.portraitCols,
      landscapeCols: draft.landscapeCols,
      showTop3: draft.showTop3,
      dial: JSON.parse(JSON.stringify(draft.dial)),
      buttons: JSON.parse(JSON.stringify(draft.buttons)),
    };
    commit({
      ...draft,
      activeVersionProfile: id,
      versionProfiles: { ...profiles, [id]: snap },
    });
    setSnapshotName('');
  }

  function addChromeProfileButton(e) {
    e.preventDefault();
    const letter = (chromeForm.letter || 'C').trim().slice(0, 2).toUpperCase();
    const item = {
      id: `chrome-${Date.now()}`,
      label: chromeForm.label.trim() || 'Chrome',
      badge: letter,
      icon: 'chrome',
      color: chromeForm.color,
      actionType: 'chrome-profile',
      actionValue: chromeForm.profileDir.trim() || 'Default',
      size: '1x1',
      category: 'system',
      favorite: true,
    };
    commit({ ...draft, buttons: [...draft.buttons, item] });
  }

  function addCustomButton(e) {
    e.preventDefault();
    if (!newBtn.label.trim() || !newBtn.actionValue.trim()) return;
    const item = {
      id: `custom-${Date.now()}`,
      label: newBtn.label.trim(),
      badge: newBtn.badge.trim().toUpperCase(),
      icon: newBtn.icon,
      color: newBtn.color,
      actionType: newBtn.actionType,
      actionValue: newBtn.actionValue.trim(),
      size: newBtn.size,
      category: newBtn.category,
      favorite: newBtn.favorite,
    };
    commit({ ...draft, buttons: [...draft.buttons, item] });
    setNewBtn({ label: '', badge: '', actionType: 'url', actionValue: 'https://', icon: 'globe', color: 'blue', size: '1x1', category: 'system', favorite: false });
  }

  function removeButton(id) {
    commit({ ...draft, buttons: draft.buttons.filter((b) => b.id !== id) });
  }

  function cycleButtonSize(id) {
    const sizes = ['1x1', '2x1', '1x2', '2x2'];
    commit({
      ...draft,
      buttons: draft.buttons.map((b) =>
        b.id === id ? { ...b, size: sizes[(sizes.indexOf(b.size || '1x1') + 1) % sizes.length] } : b
      ),
    });
  }

  function toggleFavorite(id) {
    commit({
      ...draft,
      buttons: draft.buttons.map((b) => (b.id === id ? { ...b, favorite: !b.favorite } : b)),
    });
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4">
      <div className="w-full max-w-2xl max-h-[92dvh] bg-slate-950 text-slate-100 border border-slate-800 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
          <div>
            <h2 className="text-sm font-bold tracking-tight">My Keypad v3.2.0 — Settings Studio</h2>
            <p className="text-[11px] text-slate-400">Zero-Header Corners • Non-Destructive Versions • Auto-saves to PC</p>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-xl bg-slate-900 border border-slate-800">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-6 gap-1 p-2 bg-slate-900/70 border-b border-slate-800 text-[10px] sm:text-[11px] font-medium">
          {[
            ['deck', 'Corners & Deck'],
            ['versions', 'Versions'],
            ['dial', 'Jog Dial'],
            ['buttons', 'Buttons'],
            ['boss', 'Boss & Wake'],
            ['skins', 'Skins (9)'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`py-2 rounded-xl transition ${
                tab === id ? 'bg-cyan-500 text-black font-bold' : 'text-slate-400 hover:bg-slate-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-5 text-xs">
          {tab === 'deck' && (
            <>
              <div className="grid sm:grid-cols-2 gap-3 bg-slate-900/70 p-3 rounded-2xl border border-slate-800">
                <div>
                  <label className="block text-slate-400 mb-1.5 font-semibold">Header / Space Mode</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      ['zero-header', 'Zero-Header (Max Space)'],
                      ['classic-header', 'Classic Header'],
                    ].map(([val, label]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => updateRoot({ layoutMode: val })}
                        className={`py-2 px-2 rounded-xl border text-[11px] ${
                          draft.layoutMode === val ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 font-bold' : 'bg-black border-slate-800 text-slate-400'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1.5 font-semibold">Media Timeline Style</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      ['full-width', 'Full-Width (Option 2)'],
                      ['under-grid', 'Under-Grid (Option 1)'],
                    ].map(([val, label]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => updateRoot({ timelineStyle: val })}
                        className={`py-2 px-2 rounded-xl border text-[11px] ${
                          draft.timelineStyle === val ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 font-bold' : 'bg-black border-slate-800 text-slate-400'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 bg-slate-900/70 p-3 rounded-2xl border border-slate-800">
                <div className="font-semibold text-cyan-300">4 Jog Dial Corner Buttons (Color & Action)</div>
                {[
                  ['topLeft', '1. Top-Left Corner'],
                  ['topRight', '2. Top-Right Corner'],
                  ['bottomLeft', '3. Bottom-Left Corner'],
                  ['bottomRight', '4. Bottom-Right Corner'],
                ].map(([slot, title]) => {
                  const cfg = draft.cornerButtons?.[slot] || {};
                  return (
                    <div key={slot} className="grid grid-cols-12 gap-2 items-center bg-black/60 p-2 rounded-xl border border-slate-800">
                      <span className="col-span-3 font-semibold text-slate-300">{title}</span>
                      <select
                        value={cfg.color || 'cyan'}
                        onChange={(e) => updateCorner(slot, { color: e.target.value })}
                        className="col-span-3 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 capitalize"
                      >
                        {CORNER_COLOR_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <select
                        value={cfg.action || 'toggle-drawer'}
                        onChange={(e) => updateCorner(slot, { action: e.target.value })}
                        className="col-span-4 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5"
                      >
                        {CORNER_ACTION_OPTIONS.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
                      </select>
                      <input
                        type="text"
                        maxLength={6}
                        value={cfg.label || ''}
                        onChange={(e) => updateCorner(slot, { label: e.target.value.toUpperCase() })}
                        className="col-span-2 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-center font-mono uppercase"
                      />
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {tab === 'versions' && (
            <>
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-cyan-300 font-semibold">
                  <Layers className="w-3.5 h-3.5" /> Version Profiles (Never Overwritten)
                </div>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {profileList.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyFullProfile(p)}
                      className={`p-3 rounded-2xl border text-left transition ${
                        draft.activeVersionProfile === p.id
                          ? 'border-emerald-400 bg-emerald-950/30 ring-1 ring-emerald-400'
                          : 'border-slate-800 bg-slate-900/80'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm">{p.name}</span>
                        {draft.activeVersionProfile === p.id && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">Active</span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">{p.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-slate-900/70 p-3 rounded-2xl border border-slate-800 space-y-2.5">
                <div className="font-semibold text-cyan-300">Mix & Match Across Versions</div>
                <div className="grid sm:grid-cols-4 gap-2">
                  <div>
                    <label className="block text-slate-400 mb-1">Buttons From</label>
                    <select onChange={(e) => mixFromProfile(e.target.value, 'buttons')} defaultValue="" className="w-full bg-black border border-slate-800 rounded-xl px-2 py-2">
                      <option value="" disabled>Choose...</option>
                      {profileList.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Dial From</label>
                    <select onChange={(e) => mixFromProfile(e.target.value, 'dial')} defaultValue="" className="w-full bg-black border border-slate-800 rounded-xl px-2 py-2">
                      <option value="" disabled>Choose...</option>
                      {profileList.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Skin From</label>
                    <select onChange={(e) => mixFromProfile(e.target.value, 'skin')} defaultValue="" className="w-full bg-black border border-slate-800 rounded-xl px-2 py-2">
                      <option value="" disabled>Choose...</option>
                      {profileList.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Layout From</label>
                    <select onChange={(e) => mixFromProfile(e.target.value, 'layout')} defaultValue="" className="w-full bg-black border border-slate-800 rounded-xl px-2 py-2">
                      <option value="" disabled>Choose...</option>
                      {profileList.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <form onSubmit={saveCurrentSnapshot} className="bg-slate-900/70 p-3 rounded-2xl border border-slate-800 flex gap-2">
                <input
                  type="text"
                  placeholder="Save current mix as new version (e.g. v3.2 S23 Ultra)"
                  value={snapshotName}
                  onChange={(e) => setSnapshotName(e.target.value)}
                  className="flex-1 bg-black border border-slate-800 rounded-xl px-3 py-2"
                />
                <button type="submit" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500 text-black font-bold shrink-0">
                  <Save className="w-3.5 h-3.5" /> Save Snapshot
                </button>
              </form>
            </>
          )}

          {tab === 'dial' && (
            <>
              <div className="space-y-2">
                <label className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Dial Mode & Placement</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    ['docked', 'Docked (Left/Right)'],
                    ['floating', 'Floating (Drag-to-Hide)'],
                    ['collapsed', 'Mini Pill'],
                    ['hidden', 'Hidden'],
                  ].map(([m, label]) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => updateDial({ mode: m })}
                      className={`py-2 px-2 rounded-xl border ${
                        draft.dial.mode === m ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200' : 'bg-slate-900 border-slate-800 text-slate-300'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {draft.dial.mode === 'docked' && (
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-slate-400">Landscape Side:</span>
                    {['left', 'right'].map((side) => (
                      <button
                        key={side}
                        type="button"
                        onClick={() => updateDial({ dockSide: side })}
                        className={`px-3 py-1 rounded-lg border capitalize ${
                          draft.dial.dockSide === side ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200' : 'bg-slate-900 border-slate-800'
                        }`}
                      >
                        {side}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid sm:grid-cols-3 gap-4 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                <div>
                  <div className="flex justify-between mb-1"><span>Dial Size</span><span className="text-cyan-400">{draft.dial.size}px</span></div>
                  <input type="range" min="136" max="260" value={draft.dial.size} onChange={(e) => updateDial({ size: Number(e.target.value) })} className="w-full accent-cyan-400" />
                </div>
                <div>
                  <div className="flex justify-between mb-1"><span>Opacity</span><span className="text-cyan-400">{draft.dial.opacity}%</span></div>
                  <input type="range" min="25" max="100" value={draft.dial.opacity} onChange={(e) => updateDial({ opacity: Number(e.target.value) })} className="w-full accent-cyan-400" />
                </div>
                <div>
                  <div className="flex justify-between mb-1"><span>Ring Speed</span><span className="text-cyan-400">{draft.dial.sensitivity.toFixed(1)}x</span></div>
                  <input type="range" min="0.4" max="2.5" step="0.1" value={draft.dial.sensitivity} onChange={(e) => updateDial({ sensitivity: Number(e.target.value) })} className="w-full accent-cyan-400" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Dial Skin</label>
                <div className="grid grid-cols-4 gap-2">
                  {DIAL_SKINS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => updateRoot({ dialSkin: s.id })}
                      className={`p-2 rounded-xl border flex flex-col items-center gap-1.5 ${
                        draft.dialSkin === s.id ? 'border-cyan-400 bg-cyan-950/30' : 'border-slate-800 bg-slate-900'
                      }`}
                    >
                      <span className="w-7 h-7 rounded-full border border-white/25" style={{ background: s.outerBg }} />
                      <span className="text-[10px] text-center">{s.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Outer Ring Rotate</label>
                  <select value={draft.dial.rotateAction} onChange={(e) => updateDial({ rotateAction: e.target.value })} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2">
                    <option value="volume">PC Volume (0-100%)</option>
                    <option value="tabs">Flip Chrome Tabs</option>
                  </select>
                </div>
                {[
                  ['centerAction', 'Center Tap'],
                  ['swipeUp', 'Up Arrow Button'],
                  ['swipeDown', 'Down Arrow Button'],
                ].map(([key, label]) => (
                  <div key={key}>
                    <label className="block text-slate-400 mb-1">{label}</label>
                    <select value={draft.dial[key]} onChange={(e) => updateDial({ [key]: e.target.value })} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2">
                      {ACTION_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'buttons' && (
            <>
              <div className="grid grid-cols-2 gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                <div>
                  <div className="flex justify-between mb-1"><span>Portrait Cols</span><span className="text-cyan-400">{draft.portraitCols}</span></div>
                  <input type="range" min="3" max="5" value={draft.portraitCols} onChange={(e) => updateRoot({ portraitCols: Number(e.target.value) })} className="w-full accent-cyan-400" />
                </div>
                <div>
                  <div className="flex justify-between mb-1"><span>Landscape Cols (4-8)</span><span className="text-cyan-400">{draft.landscapeCols}</span></div>
                  <input type="range" min="4" max="8" value={draft.landscapeCols} onChange={(e) => updateRoot({ landscapeCols: Number(e.target.value) })} className="w-full accent-cyan-400" />
                </div>
              </div>

              <form onSubmit={addChromeProfileButton} className="bg-slate-900/70 p-3 rounded-2xl border border-slate-800 space-y-2.5">
                <div className="font-semibold text-cyan-300">Chrome Profile Button Creator (With Letter Badge)</div>
                <div className="flex items-center gap-3">
                  <div className="relative w-14 h-14 shrink-0 rounded-2xl ai-ui-tile flex flex-col items-center justify-center">
                    <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-slate-800 border border-slate-500 text-[9px] font-bold flex items-center justify-center text-white">
                      {(chromeForm.letter || 'S').slice(0, 2).toUpperCase()}
                    </span>
                    <BrandIcon name="chrome" className="w-6 h-6" />
                    <span className="text-[8px] mt-0.5">{chromeForm.label || 'Chrome'}</span>
                  </div>
                  <div className="flex-1 grid grid-cols-3 gap-2">
                    <input type="text" maxLength={2} placeholder="Letter (S)" value={chromeForm.letter} onChange={(e) => setChromeForm({ ...chromeForm, letter: e.target.value })} className="bg-black border border-slate-800 rounded-lg px-2 py-2" />
                    <input type="text" placeholder="Label" value={chromeForm.label} onChange={(e) => setChromeForm({ ...chromeForm, label: e.target.value })} className="bg-black border border-slate-800 rounded-lg px-2 py-2" />
                    <input type="text" placeholder="Profile 1" value={chromeForm.profileDir} onChange={(e) => setChromeForm({ ...chromeForm, profileDir: e.target.value })} className="bg-black border border-slate-800 rounded-lg px-2 py-2" />
                  </div>
                </div>
                <button type="submit" className="w-full py-2 rounded-xl bg-cyan-500 text-black font-bold">
                  + Add Chrome Profile Button
                </button>
              </form>

              <form onSubmit={addCustomButton} className="space-y-2 bg-slate-900/70 p-3 rounded-2xl border border-slate-800">
                <div className="font-semibold text-emerald-400 flex items-center gap-1.5"><Plus className="w-4 h-4" /> Create Any Custom Button</div>
                <div className="grid grid-cols-3 gap-2">
                  <input type="text" placeholder="Label" value={newBtn.label} onChange={(e) => setNewBtn({ ...newBtn, label: e.target.value })} className="col-span-2 bg-black border border-slate-800 rounded-lg px-2.5 py-2" />
                  <input type="text" maxLength={4} placeholder="Badge" value={newBtn.badge} onChange={(e) => setNewBtn({ ...newBtn, badge: e.target.value })} className="bg-black border border-slate-800 rounded-lg px-2.5 py-2" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select value={newBtn.actionType} onChange={(e) => setNewBtn({ ...newBtn, actionType: e.target.value, actionValue: e.target.value === 'url' ? 'https://' : '' })} className="bg-black border border-slate-800 rounded-lg px-2 py-2">
                    <option value="url">Open Website URL</option>
                    <option value="app">Launch Windows App</option>
                    <option value="hotkey">Send Hotkey</option>
                    <option value="builtin">Built-in Action</option>
                  </select>
                  {newBtn.actionType === 'builtin' ? (
                    <select value={newBtn.actionValue} onChange={(e) => setNewBtn({ ...newBtn, actionValue: e.target.value })} className="bg-black border border-slate-800 rounded-lg px-2 py-2">
                      {ACTION_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  ) : (
                    <input type="text" placeholder="URL / Path / Hotkey" value={newBtn.actionValue} onChange={(e) => setNewBtn({ ...newBtn, actionValue: e.target.value })} className="bg-black border border-slate-800 rounded-lg px-2.5 py-2" />
                  )}
                </div>
                <div className="grid grid-cols-4 gap-2">
                  <select value={newBtn.icon} onChange={(e) => setNewBtn({ ...newBtn, icon: e.target.value })} className="bg-black border border-slate-800 rounded-lg px-2 py-2">
                    {ICON_OPTIONS.map((i) => <option key={i} value={i}>{i}</option>)}
                  </select>
                  <select value={newBtn.color} onChange={(e) => setNewBtn({ ...newBtn, color: e.target.value })} className="bg-black border border-slate-800 rounded-lg px-2 py-2">
                    {Object.keys(COLOR_PALETTE).map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <select value={newBtn.size} onChange={(e) => setNewBtn({ ...newBtn, size: e.target.value })} className="bg-black border border-slate-800 rounded-lg px-2 py-2">
                    {['1x1', '2x1', '1x2', '2x2'].map((sz) => <option key={sz} value={sz}>{sz}</option>)}
                  </select>
                  <select value={newBtn.category} onChange={(e) => setNewBtn({ ...newBtn, category: e.target.value })} className="bg-black border border-slate-800 rounded-lg px-2 py-2">
                    {CATEGORY_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>
                <button type="submit" className="w-full py-2 rounded-xl bg-emerald-500 text-black font-bold">Add Button</button>
              </form>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 font-semibold">Manage Buttons (Star = Favorite, Tap size to resize)</span>
                  <button type="button" onClick={() => { onReset(); onClose(); }} className="inline-flex items-center gap-1 text-amber-400">
                    <RotateCcw className="w-3.5 h-3.5" /> Reset v3.2
                  </button>
                </div>
                {draft.buttons.map((b) => (
                  <div key={b.id} className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-xl px-3 py-2">
                    <span className="font-medium truncate">
                      {b.label} {b.badge ? `[${b.badge}]` : ''} <span className="text-[10px] text-slate-500">({b.category || 'system'})</span>
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button type="button" onClick={() => toggleFavorite(b.id)} className={`p-1.5 rounded-lg ${b.favorite ? 'text-emerald-400' : 'text-slate-600'}`}>
                        <Star className="w-3.5 h-3.5" fill={b.favorite ? 'currentColor' : 'none'} />
                      </button>
                      <button type="button" onClick={() => cycleButtonSize(b.id)} className="px-2 py-1 rounded-lg bg-slate-800 text-cyan-300 font-mono">
                        {b.size || '1x1'}
                      </button>
                      <button type="button" onClick={() => removeButton(b.id)} className="p-1.5 text-rose-400">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'boss' && (
            <div className="space-y-4">
              <div className="bg-slate-900/70 p-3 rounded-xl border border-slate-800 space-y-3">
                <div className="font-semibold text-cyan-300">Screen Wake & Tap-to-Wake Timer</div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">Default Keep-Awake Timer (resets on touch)</label>
                    <select value={draft.awakeMinutes ?? 30} onChange={(e) => updateRoot({ awakeMinutes: Number(e.target.value) })} className="w-full bg-black border border-slate-800 rounded-xl px-3 py-2">
                      <option value={10}>10 minutes</option>
                      <option value={30}>30 minutes (Default)</option>
                      <option value={60}>60 minutes</option>
                      <option value={0}>Always Awake</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">OLED Dim Shield (Tap anywhere to wake)</label>
                    <select value={draft.dimAfterMinutes ?? 0} onChange={(e) => updateRoot({ dimAfterMinutes: Number(e.target.value) })} className="w-full bg-black border border-slate-800 rounded-xl px-3 py-2">
                      <option value={0}>Off (Stay bright for awake timer)</option>
                      <option value={10}>Dim after 10 min idle (Tap to wake)</option>
                      <option value={30}>Dim after 30 min idle (Tap to wake)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900/70 p-3 rounded-xl border border-slate-800 space-y-3">
                <label className="flex items-center justify-between font-semibold">
                  <span>Open Decoy Websites Side-by-Side on Boss Key</span>
                  <input type="checkbox" checked={Boolean(draft.bossKey.openDecoys)} onChange={(e) => updateBossKey({ openDecoys: e.target.checked })} className="w-4 h-4 accent-cyan-400" />
                </label>
                <div>
                  <label className="block text-slate-400 mb-1">Decoy Website #1 (Left Half)</label>
                  <input type="url" value={draft.bossKey.decoyUrl1 || ''} onChange={(e) => updateBossKey({ decoyUrl1: e.target.value })} className="w-full bg-black border border-slate-800 rounded-xl px-3 py-2" />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Decoy Website #2 (Right Half)</label>
                  <input type="url" value={draft.bossKey.decoyUrl2 || ''} onChange={(e) => updateBossKey({ decoyUrl2: e.target.value })} className="w-full bg-black border border-slate-800 rounded-xl px-3 py-2" />
                </div>
              </div>

              <div className="bg-slate-900/70 p-3 rounded-xl border border-slate-800 space-y-2">
                <label className="block font-semibold">Wispr Flow Record / Stop Hotkey</label>
                <select value={draft.hotkeys?.wispr || 'ctrl+win'} onChange={(e) => updateRoot({ hotkeys: { ...draft.hotkeys, wispr: e.target.value } })} className="w-full bg-black border border-slate-800 rounded-xl px-3 py-2">
                  <option value="ctrl+win">Ctrl + Win (Default Windows Wispr Flow)</option>
                  <option value="alt+space">Alt + Space</option>
                  <option value="ctrl+shift+space">Ctrl + Shift + Space</option>
                </select>
              </div>

              <div className="bg-slate-900/70 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="font-semibold">Test Claude Code Permission Hook</div>
                  <div className="text-[11px] text-slate-400">Triggers a simulated approval card</div>
                </div>
                <button type="button" onClick={() => { onTestHook(); onClose(); }} className="px-3 py-2 rounded-xl bg-amber-500 text-black font-bold">Test Hook</button>
              </div>
            </div>
          )}

          {tab === 'skins' && (
            <div className="grid sm:grid-cols-2 gap-2.5">
              {Object.values(APP_SKINS).map((skin) => (
                <button
                  key={skin.id}
                  type="button"
                  onClick={() => updateRoot({ appSkin: skin.id, dialSkin: DIAL_SKINS.some((d) => d.id === skin.id) ? skin.id : draft.dialSkin })}
                  className={`p-3 rounded-2xl border text-left transition ${
                    draft.appSkin === skin.id
                      ? 'border-cyan-400 bg-cyan-950/30 ring-1 ring-cyan-400'
                      : 'border-slate-800 bg-slate-900/80'
                  }`}
                >
                  <div className="font-bold text-sm">{skin.name}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{skin.desc}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
