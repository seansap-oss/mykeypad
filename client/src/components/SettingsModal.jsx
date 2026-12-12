import React, { useState } from 'react';
import { X, Plus, Trash2, RotateCcw, Save, Layers } from 'lucide-react';
import { APP_SKINS, DIAL_SKINS, COLOR_PALETTE } from '../skins';
import BrandIcon from './BrandIcon';

const ACTION_OPTIONS = [
  { value: 'media-play-pause', label: 'Play / Pause' },
  { value: 'media-next', label: 'Next Track' },
  { value: 'media-prev', label: 'Prev Track' },
  { value: 'volume-mute', label: 'Audio Mute' },
  { value: 'tab-prev', label: 'Chrome Prev Tab' },
  { value: 'tab-next', label: 'Chrome Next Tab' },
  { value: 'key-escape', label: 'Esc Key' },
  { value: 'wispr-toggle', label: 'Wispr Flow Rec/Stop' },
  { value: 'hide-browsers', label: 'Hide Browsers (Boss Key)' },
  { value: 'show-browsers', label: 'Show Browsers' },
  { value: 'screenshot-full', label: 'Screenshot (Full)' },
  { value: 'screenshot-snip', label: 'Snipping Tool' },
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
  'gemini', 'aistudio', 'flow', 'chrome', 'chatgpt', 'codex', 'vscode', 'antigravity',
  'wispr', 'terminal', 'escape', 'hide-browser', 'show-browser', 'screenshot',
  'mic-mute', 'play-pause', 'tab-prev', 'tab-next', 'lock', 'skull', 'globe', 'zap',
];

export default function SettingsModal({ settings, onSave, onReset, onTestHook, onClose }) {
  const [tab, setTab] = useState('versions');
  const [draft, setDraft] = useState(() => JSON.parse(JSON.stringify(settings)));
  const [snapshotName, setSnapshotName] = useState('');
  const [chromeForm, setChromeForm] = useState({ letter: 'S', label: 'Chrome', profileDir: 'Default', color: 'blue' });
  const [newBtn, setNewBtn] = useState({ label: '', badge: '', actionType: 'url', actionValue: 'https://', icon: 'globe', color: 'blue', size: '1x1' });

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

  function updateBossKey(patch) {
    commit({ ...draft, bossKey: { ...draft.bossKey, ...patch } });
  }

  function applyFullProfile(profile) {
    commit({
      ...draft,
      activeVersionProfile: profile.id,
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
  }

  function saveCurrentSnapshot(e) {
    e.preventDefault();
    const label = snapshotName.trim() || `Custom v${Object.keys(profiles).length + 1}`;
    const id = `custom-${Date.now()}`;
    const snap = {
      id,
      name: label,
      desc: `Saved layout (${draft.buttons.length} buttons, ${draft.appSkin} skin)`,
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
    };
    commit({ ...draft, buttons: [...draft.buttons, item] });
    setNewBtn({ label: '', badge: '', actionType: 'url', actionValue: 'https://', icon: 'globe', color: 'blue', size: '1x1' });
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

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4">
      <div className="w-full max-w-2xl max-h-[92dvh] bg-slate-950 text-slate-100 border border-slate-800 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
          <div>
            <h2 className="text-sm font-bold tracking-tight">My Keypad v3.1.1.1 — Settings Studio</h2>
            <p className="text-[11px] text-slate-400">Non-destructive versions • Auto-saves to PC</p>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-xl bg-slate-900 border border-slate-800">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 p-2 bg-slate-900/70 border-b border-slate-800 text-[11px] font-medium">
          {[
            ['versions', 'Versions'],
            ['dial', 'Jog Dial'],
            ['buttons', 'Buttons'],
            ['boss', 'Boss Key'],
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
                <p className="text-[11px] text-slate-400">Pull just one piece from any saved version without losing the rest of your setup:</p>
                <div className="grid sm:grid-cols-3 gap-2">
                  <div>
                    <label className="block text-slate-400 mb-1">Load Button Pack From</label>
                    <select onChange={(e) => mixFromProfile(e.target.value, 'buttons')} defaultValue="" className="w-full bg-black border border-slate-800 rounded-xl px-2.5 py-2">
                      <option value="" disabled>Choose version...</option>
                      {profileList.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Load Dial Engine From</label>
                    <select onChange={(e) => mixFromProfile(e.target.value, 'dial')} defaultValue="" className="w-full bg-black border border-slate-800 rounded-xl px-2.5 py-2">
                      <option value="" disabled>Choose version...</option>
                      {profileList.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Load Skin From</label>
                    <select onChange={(e) => mixFromProfile(e.target.value, 'skin')} defaultValue="" className="w-full bg-black border border-slate-800 rounded-xl px-2.5 py-2">
                      <option value="" disabled>Choose version...</option>
                      {profileList.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <form onSubmit={saveCurrentSnapshot} className="bg-slate-900/70 p-3 rounded-2xl border border-slate-800 flex gap-2">
                <input
                  type="text"
                  placeholder="Save current mix as new version (e.g. v3.1.1 Work)"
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
                    ['floating', 'Floating (Drag-to-Hide)'],
                    ['docked', 'Docked'],
                    ['collapsed', 'Top Mini Pill'],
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
                  <input type="range" min="110" max="260" value={draft.dial.size} onChange={(e) => updateDial({ size: Number(e.target.value) })} className="w-full accent-cyan-400" />
                </div>
                <div>
                  <div className="flex justify-between mb-1"><span>Opacity</span><span className="text-cyan-400">{draft.dial.opacity}%</span></div>
                  <input type="range" min="25" max="100" value={draft.dial.opacity} onChange={(e) => updateDial({ opacity: Number(e.target.value) })} className="w-full accent-cyan-400" />
                </div>
                <div>
                  <div className="flex justify-between mb-1"><span>Speed</span><span className="text-cyan-400">{draft.dial.sensitivity.toFixed(1)}x</span></div>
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
                  ['swipeUp', 'Swipe Up'],
                  ['swipeDown', 'Swipe Down'],
                  ['swipeLeft', 'Swipe Left'],
                  ['swipeRight', 'Swipe Right'],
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
                  <div className="flex justify-between mb-1"><span>Landscape Cols</span><span className="text-cyan-400">{draft.landscapeCols}</span></div>
                  <input type="range" min="4" max="8" value={draft.landscapeCols} onChange={(e) => updateRoot({ landscapeCols: Number(e.target.value) })} className="w-full accent-cyan-400" />
                </div>
                <label className="col-span-2 flex items-center justify-between pt-1">
                  <span>Show "Top 3 Most Used" Auto-Pin Bar</span>
                  <input type="checkbox" checked={Boolean(draft.showTop3)} onChange={(e) => updateRoot({ showTop3: e.target.checked })} className="w-4 h-4 accent-cyan-400" />
                </label>
              </div>

              {/* Chrome Profile Creator with Letter Badge Preview */}
              <form onSubmit={addChromeProfileButton} className="bg-slate-900/70 p-3 rounded-2xl border border-slate-800 space-y-2.5">
                <div className="font-semibold text-cyan-300">Chrome Profile Button Creator (With Letter Badge)</div>
                <div className="flex items-center gap-3">
                  <div className="relative w-16 h-16 shrink-0 rounded-2xl ai-ui-tile flex flex-col items-center justify-center">
                    <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-slate-800 border border-slate-500 text-[10px] font-bold flex items-center justify-center text-white">
                      {(chromeForm.letter || 'S').slice(0, 2).toUpperCase()}
                    </span>
                    <BrandIcon name="chrome" className="w-7 h-7" />
                    <span className="text-[9px] mt-0.5">{chromeForm.label || 'Chrome'}</span>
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
                  <input type="text" maxLength={4} placeholder="Badge (APP)" value={newBtn.badge} onChange={(e) => setNewBtn({ ...newBtn, badge: e.target.value })} className="bg-black border border-slate-800 rounded-lg px-2.5 py-2" />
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
                <div className="grid grid-cols-3 gap-2">
                  <select value={newBtn.icon} onChange={(e) => setNewBtn({ ...newBtn, icon: e.target.value })} className="bg-black border border-slate-800 rounded-lg px-2 py-2">
                    {ICON_OPTIONS.map((i) => <option key={i} value={i}>{i}</option>)}
                  </select>
                  <select value={newBtn.color} onChange={(e) => setNewBtn({ ...newBtn, color: e.target.value })} className="bg-black border border-slate-800 rounded-lg px-2 py-2">
                    {Object.keys(COLOR_PALETTE).map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <select value={newBtn.size} onChange={(e) => setNewBtn({ ...newBtn, size: e.target.value })} className="bg-black border border-slate-800 rounded-lg px-2 py-2">
                    {['1x1', '2x1', '1x2', '2x2'].map((sz) => <option key={sz} value={sz}>Size {sz}</option>)}
                  </select>
                </div>
                <button type="submit" className="w-full py-2 rounded-xl bg-emerald-500 text-black font-bold">Add Button</button>
              </form>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 font-semibold">Manage Buttons (Tap size to resize)</span>
                  <button type="button" onClick={() => { onReset(); onClose(); }} className="inline-flex items-center gap-1 text-amber-400">
                    <RotateCcw className="w-3.5 h-3.5" /> Reset Defaults
                  </button>
                </div>
                {draft.buttons.map((b) => (
                  <div key={b.id} className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-xl px-3 py-2">
                    <span className="font-medium truncate">
                      {b.label} {b.badge ? `[${b.badge}]` : ''}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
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
                <label className="flex items-center justify-between font-semibold">
                  <span>Open Decoy Websites Side-by-Side on Hide Browsers</span>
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
