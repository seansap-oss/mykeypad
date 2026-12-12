export const APP_SKINS = {
  'ai-ui': {
    id: 'ai-ui',
    name: 'AI UI (Quantum Prism)',
    desc: "Gemini's signature animated aurora frosted glass & jewel 3D tiles",
    isLight: false,
    pageClass: 'ai-ui-bg text-slate-100',
    headerClass: 'bg-slate-950/75 border-cyan-400/20 text-slate-100',
    pillClass: 'bg-slate-900/80 border-slate-700/70 text-slate-200',
    tileMode: 'ai-ui',
  },
  obsidian: {
    id: 'obsidian',
    name: 'Obsidian 3D Metal',
    desc: 'Brushed dark metal & glowing 3D tiles',
    isLight: false,
    pageClass: 'bg-zinc-950 text-zinc-100',
    headerClass: 'bg-zinc-900/90 border-zinc-800/80 text-zinc-100',
    pillClass: 'bg-zinc-900 border-zinc-700/80 text-zinc-200',
    tileMode: '3d-dark',
  },
  oled: {
    id: 'oled',
    name: 'Pure OLED Stealth',
    desc: 'Pitch-black burn-in safe neon outlines',
    isLight: false,
    pageClass: 'bg-black text-zinc-100',
    headerClass: 'bg-black/95 border-zinc-900 text-zinc-100',
    pillClass: 'bg-black border-zinc-800 text-zinc-200',
    tileMode: 'oled',
  },
  'ipad-light': {
    id: 'ipad-light',
    name: 'iPad Frosted Glass',
    desc: 'Bright pearl-white 3D neumorphic glass',
    isLight: true,
    pageClass: 'bg-slate-100 text-slate-900',
    headerClass: 'bg-white/90 border-slate-200/90 text-slate-900 shadow-sm',
    pillClass: 'bg-white border-slate-200 text-slate-700 shadow-sm',
    tileMode: '3d-light',
  },
  cartoon: {
    id: 'cartoon',
    name: 'Cartoon Pop-Art',
    desc: 'Bold comic outlines & punchy 3D shadows',
    isLight: true,
    pageClass: 'bg-amber-50 text-zinc-950 skin-cartoon',
    headerClass: 'bg-yellow-300 border-b-3 border-black text-black',
    pillClass: 'bg-white border-2 border-black text-black shadow-[2px_2px_0px_#000]',
    tileMode: 'cartoon',
  },
  cyberpunk: {
    id: 'cyberpunk',
    name: 'Cyberpunk Arcade',
    desc: 'Hot magenta & electric cyan synthwave',
    isLight: false,
    pageClass: 'cyber-bg text-fuchsia-100',
    headerClass: 'bg-purple-950/90 border-fuchsia-500/40 text-cyan-200',
    pillClass: 'bg-purple-950/80 border-cyan-400/50 text-cyan-200',
    tileMode: 'cyberpunk',
  },
  candy: {
    id: 'candy',
    name: 'Candy 3D Clay',
    desc: 'Chunky glossy pastel-vibrant 3D toy UI',
    isLight: true,
    pageClass: 'bg-rose-50 text-slate-800',
    headerClass: 'bg-white/85 border-rose-200 text-slate-800',
    pillClass: 'bg-white border-rose-200 text-slate-700 shadow-sm',
    tileMode: 'clay',
  },
  retro: {
    id: 'retro',
    name: 'Retro Handheld',
    desc: '90s tactile beige buttons & amber LCD',
    isLight: true,
    pageClass: 'bg-[#d8d3c3] text-[#1f2419] skin-retro',
    headerClass: 'bg-[#2a3122] border-b-2 border-[#161a12] text-[#b9d96b]',
    pillClass: 'bg-[#c5bfae] border-2 border-[#4a4d3f] text-[#1f2419]',
    tileMode: 'retro',
  },
  carbon: {
    id: 'carbon',
    name: 'Stealth Carbon Pro',
    desc: 'Carbon fiber weave + amber racing LEDs',
    isLight: false,
    pageClass: 'carbon-bg text-zinc-100',
    headerClass: 'bg-zinc-950/95 border-amber-500/30 text-amber-100',
    pillClass: 'bg-zinc-900 border-amber-500/40 text-amber-200',
    tileMode: '3d-dark',
  },
};

export const DIAL_SKINS = [
  { id: 'ai-ui', name: 'AI UI Prism', ring: '#38bdf8', outerBg: 'radial-gradient(circle at 28% 28%, rgba(56,189,248,0.38), rgba(99,102,241,0.28) 45%, rgba(15,23,42,0.92))', centerBg: 'radial-gradient(circle at 30% 30%, #1e293b, #020617)', text: '#e0f2fe' },
  { id: 'obsidian', name: 'Obsidian Metal', ring: '#2dd4bf', outerBg: 'radial-gradient(circle at 30% 30%, #3f3f46, #18181b 65%, #09090b)', centerBg: 'radial-gradient(circle at 30% 30%, #52525b, #18181b)', text: '#f4f4f5' },
  { id: 'neon', name: 'Neon Ring', ring: '#ec4899', outerBg: 'radial-gradient(circle, #1e1b4b, #090314)', centerBg: 'radial-gradient(circle, #312e81, #0f0728)', text: '#67e8f9' },
  { id: 'ipad-light', name: 'iPad Glass', ring: '#0ea5e9', outerBg: 'radial-gradient(circle at 30% 30%, #ffffff, #e2e8f0)', centerBg: 'radial-gradient(circle at 30% 30%, #f8fafc, #cbd5e1)', text: '#0f172a' },
  { id: 'cartoon', name: 'Cartoon Pop', ring: '#ef4444', outerBg: 'radial-gradient(circle, #fde047, #facc15)', centerBg: '#38bdf8', text: '#000000' },
  { id: 'retro', name: 'Retro LCD', ring: '#f59e0b', outerBg: 'radial-gradient(circle, #4a4e42, #262922)', centerBg: '#b78928', text: '#1c1917' },
  { id: 'carbon', name: 'Carbon Pro', ring: '#f97316', outerBg: 'radial-gradient(circle, #27272a, #09090b)', centerBg: 'radial-gradient(circle, #3f3f46, #111113)', text: '#fdba74' },
  { id: 'oled', name: 'OLED Ring', ring: '#10b981', outerBg: '#000000', centerBg: '#09090b', text: '#6ee7b7' },
];

export const COLOR_PALETTE = {
  coral: { dark: 'from-rose-500/90 to-orange-600/90 border-rose-400/50 text-white', light: 'from-rose-100 to-orange-100 border-rose-300 text-rose-800', cartoon: 'bg-rose-400 text-black', oled: 'bg-black border-rose-500 text-rose-300', rim: 'hover:border-rose-400/60' },
  rose: { dark: 'from-pink-600/85 to-rose-700/85 border-pink-400/50 text-white', light: 'from-pink-100 to-rose-100 border-pink-300 text-pink-800', cartoon: 'bg-pink-400 text-black', oled: 'bg-black border-pink-500 text-pink-300', rim: 'hover:border-pink-400/60' },
  blue: { dark: 'from-blue-600/90 to-indigo-700/90 border-blue-400/50 text-white', light: 'from-blue-100 to-sky-100 border-blue-300 text-blue-800', cartoon: 'bg-sky-400 text-black', oled: 'bg-black border-blue-500 text-blue-300', rim: 'hover:border-sky-400/60' },
  emerald: { dark: 'from-emerald-500/90 to-teal-700/90 border-emerald-400/50 text-white', light: 'from-emerald-100 to-teal-100 border-emerald-300 text-emerald-800', cartoon: 'bg-emerald-400 text-black', oled: 'bg-black border-emerald-500 text-emerald-300', rim: 'hover:border-emerald-400/60' },
  purple: { dark: 'from-purple-600/90 to-fuchsia-700/90 border-purple-400/50 text-white', light: 'from-purple-100 to-fuchsia-100 border-purple-300 text-purple-800', cartoon: 'bg-purple-400 text-black', oled: 'bg-black border-purple-500 text-purple-300', rim: 'hover:border-purple-400/60' },
  indigo: { dark: 'from-indigo-500/90 to-blue-700/90 border-indigo-400/50 text-white', light: 'from-indigo-100 to-blue-100 border-indigo-300 text-indigo-800', cartoon: 'bg-indigo-400 text-white', oled: 'bg-black border-indigo-500 text-indigo-300', rim: 'hover:border-indigo-400/60' },
  amber: { dark: 'from-amber-500/90 to-orange-600/90 border-amber-300/50 text-white', light: 'from-amber-100 to-yellow-100 border-amber-300 text-amber-900', cartoon: 'bg-yellow-300 text-black', oled: 'bg-black border-amber-500 text-amber-300', rim: 'hover:border-amber-400/60' },
  cyan: { dark: 'from-cyan-500/90 to-sky-700/90 border-cyan-300/50 text-white', light: 'from-cyan-100 to-sky-100 border-cyan-300 text-cyan-900', cartoon: 'bg-cyan-300 text-black', oled: 'bg-black border-cyan-400 text-cyan-300', rim: 'hover:border-cyan-400/60' },
  teal: { dark: 'from-teal-500/90 to-emerald-700/90 border-teal-300/50 text-white', light: 'from-teal-100 to-emerald-100 border-teal-300 text-teal-900', cartoon: 'bg-teal-300 text-black', oled: 'bg-black border-teal-400 text-teal-300', rim: 'hover:border-teal-400/60' },
  pink: { dark: 'from-fuchsia-500/90 to-pink-700/90 border-fuchsia-300/50 text-white', light: 'from-fuchsia-100 to-pink-100 border-fuchsia-300 text-fuchsia-900', cartoon: 'bg-fuchsia-400 text-black', oled: 'bg-black border-fuchsia-500 text-fuchsia-300', rim: 'hover:border-fuchsia-400/60' },
  orange: { dark: 'from-orange-500/90 to-red-600/90 border-orange-300/50 text-white', light: 'from-orange-100 to-amber-100 border-orange-300 text-orange-900', cartoon: 'bg-orange-400 text-black', oled: 'bg-black border-orange-500 text-orange-300', rim: 'hover:border-orange-400/60' },
  green: { dark: 'from-green-500/90 to-emerald-700/90 border-green-300/50 text-white', light: 'from-green-100 to-emerald-100 border-green-300 text-green-900', cartoon: 'bg-lime-400 text-black', oled: 'bg-black border-green-500 text-green-300', rim: 'hover:border-green-400/60' },
  violet: { dark: 'from-violet-600/90 to-purple-800/90 border-violet-400/50 text-white', light: 'from-violet-100 to-purple-100 border-violet-300 text-violet-900', cartoon: 'bg-violet-400 text-black', oled: 'bg-black border-violet-500 text-violet-300', rim: 'hover:border-violet-400/60' },
  red: { dark: 'from-red-600/90 to-rose-800/90 border-red-400/50 text-white', light: 'from-red-100 to-rose-100 border-red-300 text-red-900', cartoon: 'bg-red-400 text-black', oled: 'bg-black border-red-500 text-red-300', rim: 'hover:border-red-400/60' },
};

export function getTileClasses(colorName, skinId) {
  const pal = COLOR_PALETTE[colorName] || COLOR_PALETTE.blue;
  const skin = APP_SKINS[skinId] || APP_SKINS['ai-ui'];

  if (skin.tileMode === 'ai-ui') return `ai-ui-tile text-slate-100 ${pal.rim}`;
  if (skin.tileMode === 'cartoon') return `${pal.cartoon} cartoon-tile`;
  if (skin.tileMode === 'oled') return `${pal.oled} border-2`;
  if (skin.tileMode === '3d-light') return `bg-gradient-to-br ${pal.light} border shadow-[0_6px_14px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,0.9)]`;
  if (skin.tileMode === 'clay') return `bg-gradient-to-br ${pal.light} border border-white/80 clay-tile`;
  if (skin.tileMode === 'retro') return 'bg-[#bdb6a2] border-2 border-[#3e4234] text-[#1a1f16] shadow-[3px_3px_0px_#3e4234]';
  if (skin.tileMode === 'cyberpunk') return `bg-gradient-to-br ${pal.dark} border border-cyan-300/60 shadow-[0_0_18px_rgba(236,72,153,0.35)]`;
  return `bg-gradient-to-br ${pal.dark} border border-t-white/25`;
}
