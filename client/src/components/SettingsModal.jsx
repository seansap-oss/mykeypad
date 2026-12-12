import React, { useState } from 'react';
import { X, Plus, Trash2, RotateCcw } from 'lucide-react';
import { APP_SKINS, DIAL_SKINS, COLOR_PALETTE } from '../skins';

const ACTION_OPTIONS = [
  { value: 'media-play-pause', label: 'Play / Pause' },
  { value: 'media-next', label: 'Next Track' },
  { value: 'media-prev', label: 'Prev Track' },
  { value: 'volume-mute', label: 'Audio Mute' },
  { value: 'tab-prev', label: 'Chrome Prev Tab' },
  { value: 'tab-next', label: 'Chrome Next Tab' },
  { value: 'wispr-toggle', label: 'Wispr Flow Rec/Stop' },
  { value: 'hide-browsers', label: 'Hide Browsers (Boss Key)' },
  { value: 'show-browsers', label: 'Show Browsers' },
  { value: 'screenshot-full', label: 'Screenshot (Full)' },
  { value: 'screenshot-snip', label: 'Snipping Tool' },
  { value: 'app-vscode', label: 'VS Code' },
  { value: 'app-chatgpt', label: 'ChatGPT' },
  { value: 'app-gemini', label: 'Gemini' },
  { value: 'app-antigravity', label: 'Antigravity' },
  { value: 'app-terminal', label: 'Terminal' },
];

const ICON_OPTIONS = [
  'zap', 'globe', 'vscode', 'chatgpt', 'gemini', 'antigravity', 'wispr',
  'terminal', 'hide-browser', 'show-browser', 'screenshot', 'mic-mute',
  'play-pause', 'tab-prev', 'tab-next', 'lock', 'skull', 'mute',
];

export default function SettingsModal({ settings, onSave, onReset, onTestHook, onClose }) {
  const [tab, setTab] = useState('dial');
  const [draft, setDraft] = useState(() => JSON.parse(JSON.stringify(settings)));
  const [newBtn, setNewBtn] = useState({
    label: '',
    actionType: 'url',
    actionValue: 'https://',
    icon: 'globe',
    color: 'blue',
    size: '1x1',
  });

  function updateDial(patch) {
    const next = { ...draft, dial: { ...draft.dial, ...patch } };
    setDraft(next);
    onSave(next);
  }

  function updateRoot(patch) {
    const next = { ...draft, ...patch };
    setDraft(next);
    onSave(next);
  }

  function updateBossKey(patch) {
    const next = { ...draft, bossKey: { ...draft.bossKey, ...patch } };
    setDraft(next);
    onSave(next);
  }

  function addCustomButton(e) {
    e.preventDefault();
    if (!newBtn.label.trim() || !newBtn.actionValue.trim()) return;
    const item = {
      id: `custom-${Date.now()}`,
      label: newBtn.label.trim(),
      icon: newBtn.icon,
      color: newBtn.color,
      actionType: newBtn.actionType,
      actionValue: newBtn.actionValue.trim(),
      size: newBtn.size,
    };
    const next = { ...draft, buttons: [...draft.buttons, item] };
    setDraft(next);
    onSave(next);
    setNewBtn({ label: '', actionType: 'url', actionValue: 'https://', icon: 'globe', color: 'blue', size: '1x1' });
  }

  function removeButton(id) {
    const next = { ...draft, buttons: draft.buttons.filter((b) => b.id !== id) };
    setDraft(next);
    onSave(next);
  }

  function cycleButtonSize(id) {
    const sizes = ['1x1', '2x1', '1x2', '2x2'];
    const next = {
      ...draft,
      buttons: draft.buttons.map((b) =>
        b.id === id ? { ...b, size: sizes[(sizes.indexOf(b.size || '1x1') + 1) % sizes.length] } : b
      ),
    };
    setDraft(next);
    onSave(next);
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4">
      <div className="w-full max-w-2xl max-h-[92dvh] bg-zinc-950 text-zinc-100 border border-zinc-800 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
          <div>
            <h2 className="text-sm font-bold tracking-tight">My Keypad v2.0.1 — Settings Studio</h2>
            <p className="text-[11px] text-zinc-400">Changes save automatically to your PC</p>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-xl bg-zinc-900 border border-zinc-800">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 p-2 bg-zinc-900/70 border-b border-zinc-800 text-xs font-medium">
          {[
            ['dial', 'Jog Dial'],
            ['buttons', 'Buttons'],
            ['boss', 'Boss Key'],
            ['skins', 'Skins (8)'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`py-2 rounded-xl transition ${
                tab === id ? 'bg-emerald-600 text-black font-semibold' : 'text-zinc-400 hover:bg-zinc-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-5 text-xs">
          {tab === 'dial' && (
            <>
              <div className="space-y-2">
                <label className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">Dial Mode & Placement</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    ['docked', 'Docked'],
                    ['floating', 'Floating (Drag)'],
                    ['collapsed', 'Top Mini Pill'],
                    ['hidden', 'Hidden'],
                  ].map(([m, label]) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => updateDial({ mode: m })}
                      className={`py-2 px-2 rounded-xl border ${
                        draft.dial.mode === m ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300' : 'bg-zinc-900 border-zinc-800 text-zinc-300'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {draft.dial.mode === 'docked' && (
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-zinc-400">Landscape Side:</span>
                    {['left', 'right'].map((side) => (
                      <button
                        key={side}
                        type="button"
                        onClick={() => updateDial({ dockSide: side })}
                        className={`px-3 py-1 rounded-lg border capitalize ${
                          draft.dial.dockSide === side ? 'bg-cyan-600/20 border-cyan-500 text-cyan-300' : 'bg-zinc-900 border-zinc-800'
                        }`}
                      >
                        {side}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid sm:grid-cols-3 gap-4 bg-zinc-900/60 p-3 rounded-xl border border-zinc-800">
                <div>
                  <div className="flex justify-between mb-1">
                    <span>Dial Size</span>
                    <span className="text-emerald-400">{draft.dial.size}px</span>
                  </div>
                  <input
                    type="range"
                    min="110"
                    max="260"
                    value={draft.dial.size}
                    onChange={(e) => updateDial({ size: Number(e.target.value) })}
                    className="w-full accent-emerald-500"
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span>Opacity</span>
                    <span className="text-emerald-400">{draft.dial.opacity}%</span>
                  </div>
                  <input
                    type="range"
                    min="25"
                    max="100"
                    value={draft.dial.opacity}
                    onChange={(e) => updateDial({ opacity: Number(e.target.value) })}
                    className="w-full accent-emerald-500"
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span>Speed / Sensitivity</span>
                    <span className="text-emerald-400">{draft.dial.sensitivity.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.4"
                    max="2.5"
                    step="0.1"
                    value={draft.dial.sensitivity}
                    onChange={(e) => updateDial({ sensitivity: Number(e.target.value) })}
                    className="w-full accent-emerald-500"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">Dial Skin</label>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {DIAL_SKINS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => updateRoot({ dialSkin: s.id })}
                      className={`p-2 rounded-xl border flex flex-col items-center gap-1.5 ${
                        draft.dialSkin === s.id ? 'border-emerald-500 bg-emerald-950/30' : 'border-zinc-800 bg-zinc-900'
                      }`}
                    >
                      <span className="w-8 h-8 rounded-full border border-white/20" style={{ background: s.outerBg }} />
                      <span className="text-[11px]">{s.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">Outer Ring Rotate</label>
                  <select
                    value={draft.dial.rotateAction}
                    onChange={(e) => updateDial({ rotateAction: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2"
                  >
                    <option value="volume">PC Volume (0-100%)</option>
                    <option value="tabs">Flip Chrome Tabs (Prev/Next)</option>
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
                    <label className="block text-zinc-400 mb-1">{label}</label>
                    <select
                      value={draft.dial[key]}
                      onChange={(e) => updateDial({ [key]: e.target.value })}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2"
                    >
                      {ACTION_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'buttons' && (
            <>
              <div className="grid grid-cols-2 gap-3 bg-zinc-900/60 p-3 rounded-xl border border-zinc-800">
                <div>
                  <div className="flex justify-between mb-1">
                    <span>Portrait Columns</span>
                    <span className="text-emerald-400">{draft.portraitCols}</span>
                  </div>
                  <input
                    type="range"
                    min="3"
                    max="5"
                    value={draft.portraitCols}
                    onChange={(e) => updateRoot({ portraitCols: Number(e.target.value) })}
                    className="w-full accent-emerald-500"
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span>Landscape Columns</span>
                    <span className="text-emerald-400">{draft.landscapeCols}</span>
                  </div>
                  <input
                    type="range"
                    min="4"
                    max="8"
                    value={draft.landscapeCols}
                    onChange={(e) => updateRoot({ landscapeCols: Number(e.target.value) })}
                    className="w-full accent-emerald-500"
                  />
                </div>
                <label className="col-span-2 flex items-center justify-between pt-1">
                  <span>Show "Top 3 Most Used" Auto-Pin Bar</span>
                  <input
                    type="checkbox"
                    checked={Boolean(draft.showTop3)}
                    onChange={(e) => updateRoot({ showTop3: e.target.checked })}
                    className="w-4 h-4 accent-emerald-500"
                  />
                </label>
              </div>

              <form onSubmit={addCustomButton} className="space-y-2.5 bg-zinc-900/70 p-3 rounded-xl border border-zinc-800">
                <div className="font-semibold text-emerald-400 flex items-center gap-1.5">
                  <Plus className="w-4 h-4" /> Create New Button
                </div>
                <div className="grid sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Button Label (e.g. YouTube)"
                    value={newBtn.label}
                    onChange={(e) => setNewBtn({ ...newBtn, label: e.target.value })}
                    className="bg-black border border-zinc-800 rounded-lg px-2.5 py-2"
                  />
                  <select
                    value={newBtn.actionType}
                    onChange={(e) => setNewBtn({ ...newBtn, actionType: e.target.value, actionValue: e.target.value === 'url' ? 'https://' : '' })}
                    className="bg-black border border-zinc-800 rounded-lg px-2.5 py-2"
                  >
                    <option value="url">Open Website URL</option>
                    <option value="app">Launch Windows App / Path</option>
                    <option value="hotkey">Send Hotkey (e.g. ^+t)</option>
                    <option value="builtin">Built-in PC Action</option>
                  </select>
                </div>
                {newBtn.actionType === 'builtin' ? (
                  <select
                    value={newBtn.actionValue}
                    onChange={(e) => setNewBtn({ ...newBtn, actionValue: e.target.value })}
                    className="w-full bg-black border border-zinc-800 rounded-lg px-2.5 py-2"
                  >
                    {ACTION_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    placeholder={newBtn.actionType === 'url' ? 'https://example.com' : 'notepad.exe or C:\Path\App.exe'}
                    value={newBtn.actionValue}
                    onChange={(e) => setNewBtn({ ...newBtn, actionValue: e.target.value })}
                    className="w-full bg-black border border-zinc-800 rounded-lg px-2.5 py-2"
                  />
                )}
                <div className="grid grid-cols-3 gap-2">
                  <select value={newBtn.icon} onChange={(e) => setNewBtn({ ...newBtn, icon: e.target.value })} className="bg-black border border-zinc-800 rounded-lg px-2 py-2">
                    {ICON_OPTIONS.map((i) => <option key={i} value={i}>{i}</option>)}
                  </select>
                  <select value={newBtn.color} onChange={(e) => setNewBtn({ ...newBtn, color: e.target.value })} className="bg-black border border-zinc-800 rounded-lg px-2 py-2">
                    {Object.keys(COLOR_PALETTE).map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <select value={newBtn.size} onChange={(e) => setNewBtn({ ...newBtn, size: e.target.value })} className="bg-black border border-zinc-800 rounded-lg px-2 py-2">
                    {['1x1', '2x1', '1x2', '2x2'].map((sz) => <option key={sz} value={sz}>Size {sz}</option>)}
                  </select>
                </div>
                <button type="submit" className="w-full py-2 rounded-xl bg-emerald-600 text-black font-semibold">
                  Add Button to Keypad
                </button>
              </form>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400 font-semibold">Manage Buttons (Tap size to resize)</span>
                  <button
                    type="button"
                    onClick={() => {
                      onReset();
                      onClose();
                    }}
                    className="inline-flex items-center gap-1 text-amber-400"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset Defaults
                  </button>
                </div>
                {draft.buttons.map((b) => (
                  <div key={b.id} className="flex items-center justify-between bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2">
                    <span className="font-medium truncate">{b.label}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => cycleButtonSize(b.id)}
                        className="px-2 py-1 rounded-lg bg-zinc-800 text-cyan-300 font-mono"
                      >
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
              <div className="bg-zinc-900/70 p-3 rounded-xl border border-zinc-800 space-y-3">
                <label className="flex items-center justify-between font-semibold">
                  <span>Open Decoy Websites Side-by-Side on Hide Browsers</span>
                  <input
                    type="checkbox"
                    checked={Boolean(draft.bossKey.openDecoys)}
                    onChange={(e) => updateBossKey({ openDecoys: e.target.checked })}
                    className="w-4 h-4 accent-emerald-500"
                  />
                </label>
                <div>
                  <label className="block text-zinc-400 mb-1">Decoy Website #1 (Left Half)</label>
                  <input
                    type="url"
                    value={draft.bossKey.decoyUrl1 || ''}
                    onChange={(e) => updateBossKey({ decoyUrl1: e.target.value })}
                    placeholder="https://news.ycombinator.com"
                    className="w-full bg-black border border-zinc-800 rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Decoy Website #2 (Right Half — optional)</label>
                  <input
                    type="url"
                    value={draft.bossKey.decoyUrl2 || ''}
                    onChange={(e) => updateBossKey({ decoyUrl2: e.target.value })}
                    placeholder="https://docs.google.com"
                    className="w-full bg-black border border-zinc-800 rounded-xl px-3 py-2"
                  />
                </div>
              </div>

              <div className="bg-zinc-900/70 p-3 rounded-xl border border-zinc-800 space-y-2">
                <label className="block font-semibold">Wispr Flow Record / Stop Hotkey</label>
                <select
                  value={draft.hotkeys?.wispr || 'ctrl+win'}
                  onChange={(e) => updateRoot({ hotkeys: { ...draft.hotkeys, wispr: e.target.value } })}
                  className="w-full bg-black border border-zinc-800 rounded-xl px-3 py-2"
                >
                  <option value="ctrl+win">Ctrl + Win (Default Windows Wispr Flow)</option>
                  <option value="alt+space">Alt + Space</option>
                  <option value="ctrl+shift+space">Ctrl + Shift + Space</option>
                </select>
              </div>

              <div className="bg-zinc-900/70 p-3 rounded-xl border border-zinc-800 flex items-center justify-between">
                <div>
                  <div className="font-semibold">Test Claude Code Permission Hook</div>
                  <div className="text-[11px] text-zinc-400">Sends a simulated approval banner to your phone</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onTestHook();
                    onClose();
                  }}
                  className="px-3 py-2 rounded-xl bg-amber-500 text-black font-semibold"
                >
                  Test Hook
                </button>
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
                      ? 'border-emerald-400 bg-emerald-950/30 ring-1 ring-emerald-400'
                      : 'border-zinc-800 bg-zinc-900/80'
                  }`}
                >
                  <div className="font-bold text-sm">{skin.name}</div>
                  <div className="text-[11px] text-zinc-400 mt-0.5">{skin.desc}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
