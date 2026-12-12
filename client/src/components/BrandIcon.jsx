import React from 'react';
import {
  Mic,
  MicOff,
  Terminal,
  EyeOff,
  Eye,
  Camera,
  Lock,
  Skull,
  Play,
  Pause,
  ArrowLeft,
  ArrowRight,
  Globe,
  Sparkles,
  Zap,
  VolumeX,
  Calculator,
  FolderOpen,
  Search,
  Settings,
  ShieldCheck,
  AlertTriangle,
  Code2,
} from 'lucide-react';

export default function BrandIcon({ name, className = 'w-7 h-7', isPlaying = false }) {
  if (name === 'claude') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className}>
        <g stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round">
          <line x1="16" y1="3" x2="16" y2="29" />
          <line x1="3" y1="16" x2="29" y2="16" />
          <line x1="6.8" y1="6.8" x2="25.2" y2="25.2" />
          <line x1="25.2" y1="6.8" x2="6.8" y2="25.2" />
        </g>
        <circle cx="16" cy="16" r="3.5" fill="#FDE68A" />
      </svg>
    );
  }
  if (name === 'youtube') {
    return (
      <svg viewBox="0 0 32 32" className={className}>
        <rect x="2" y="6" width="28" height="20" rx="6" fill="#EF4444" />
        <polygon points="13,11 22,16 13,21" fill="#FFFFFF" />
      </svg>
    );
  }
  if (name === 'spotify') {
    return (
      <svg viewBox="0 0 32 32" className={className}>
        <circle cx="16" cy="16" r="14" fill="#22C55E" />
        <path d="M9.5 12.8c4.4-1.3 9.3-1 13.2 1.1" stroke="#052E16" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <path d="M10.8 16.8c3.6-1 7.6-.8 10.8 1" stroke="#052E16" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path d="M12 20.6c2.8-.7 5.9-.5 8.5.8" stroke="#052E16" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      </svg>
    );
  }
  if (name === 'whatsapp' || name === 'whatsapp-business') {
    return (
      <svg viewBox="0 0 32 32" className={className}>
        <circle cx="16" cy="15.5" r="12.5" fill={name === 'whatsapp-business' ? '#0D9488' : '#22C55E'} />
        <path d="M7.5 25.5L9 20.5L13 24L7.5 25.5Z" fill={name === 'whatsapp-business' ? '#0D9488' : '#22C55E'} />
        {name === 'whatsapp-business' ? (
          <text x="16" y="20.5" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="800" fontFamily="sans-serif">B</text>
        ) : (
          <path d="M12.2 11.2c.4-.4 1-.4 1.4.1l1 1.4c.3.4.2 1-.1 1.3l-.7.6c.7 1.3 1.7 2.3 3 3l.6-.7c.3-.3.9-.4 1.3-.1l1.4 1c.5.4.5 1 .1 1.4l-.8.8c-.9.9-2.3 1.1-3.5.5-2.8-1.4-5-3.6-6.4-6.4-.6-1.2-.4-2.6.5-3.5l.8-.8Z" fill="#FFFFFF" />
        )}
      </svg>
    );
  }
  if (name === 'photoshop') {
    return (
      <div className="w-7 h-7 rounded-lg bg-[#001E36] border border-[#31A8FF] flex items-center justify-center text-[12px] font-extrabold text-[#31A8FF]">
        Ps
      </div>
    );
  }
  if (name === 'opencode') return <Code2 className={`${className} text-cyan-300`} />;
  if (name === 'calculator') return <Calculator className={`${className} text-indigo-300`} />;
  if (name === 'explorer') return <FolderOpen className={`${className} text-amber-300`} />;
  if (name === 'win-search') return <Search className={`${className} text-cyan-300`} />;
  if (name === 'win-settings') return <Settings className={`${className} text-violet-300`} />;
  if (name === 'boss-key') return <AlertTriangle className={`${className} text-rose-400`} />;
  if (name === 'approve') return <ShieldCheck className={`${className} text-emerald-400`} />;

  if (name === 'gemini') {
    return (
      <svg viewBox="0 0 32 32" className={className}>
        <defs>
          <linearGradient id="gemGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4285F4" />
            <stop offset="45%" stopColor="#8B5CF6" />
            <stop offset="80%" stopColor="#EC4899" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>
        <path d="M16 2c1.1 7.2 6.8 12.9 14 14-7.2 1.1-12.9 6.8-14 14-1.1-7.2-6.8-12.9-14-14 7.2-1.1 12.9-6.8 14-14Z" fill="url(#gemGrad)" />
      </svg>
    );
  }
  if (name === 'aistudio') {
    return (
      <svg viewBox="0 0 32 32" className={className}>
        <defs>
          <linearGradient id="aisGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#3B82F6" />
          </linearGradient>
        </defs>
        <path d="M14 4c.9 5.5 4.5 9.1 10 10-5.5.9-9.1 4.5-10 10-.9-5.5-4.5-9.1-10-10 5.5-.9 9.1-4.5 10-10Z" fill="url(#aisGrad)" />
        <path d="M25 18c.4 2.2 1.8 3.6 4 4-2.2.4-3.6 1.8-4 4-.4-2.2-1.8-3.6-4-4 2.2-.4 3.6-1.8 4-4Z" fill="#7DD3FC" />
      </svg>
    );
  }
  if (name === 'flow') {
    return (
      <svg viewBox="0 0 32 32" className={className}>
        <defs>
          <linearGradient id="flowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="50%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#FB7185" />
          </linearGradient>
        </defs>
        <path d="M4 9.5C4 7.6 6.1 6.5 7.7 7.6l9.8 6.8c1.3.9 1.3 2.8 0 3.7l-9.8 6.8C6.1 26 4 24.9 4 23V9.5Z" fill="url(#flowGrad)" opacity="0.92" />
        <path d="M28 9.5c0-1.9-2.1-3-3.7-1.9l-9.8 6.8c-1.3.9-1.3 2.8 0 3.7l9.8 6.8c1.6 1.1 3.7 0 3.7-1.9V9.5Z" fill="#60A5FA" opacity="0.65" />
      </svg>
    );
  }
  if (name === 'chrome') {
    return (
      <svg viewBox="0 0 32 32" className={className}>
        <circle cx="16" cy="16" r="14" fill="#FBBC05" />
        <path d="M16 2a14 14 0 0 1 12.1 7H16a7 7 0 0 0-6.1 3.5L5.2 4.4A13.9 13.9 0 0 1 16 2Z" fill="#EA4335" />
        <path d="M2 16a14 14 0 0 1 3.2-8.9l6.1 10.6A7 7 0 0 0 16 23l-4.5 7.8A14 14 0 0 1 2 16Z" fill="#34A853" />
        <circle cx="16" cy="16" r="6.6" fill="#FFFFFF" />
        <circle cx="16" cy="16" r="5.1" fill="#4285F4" />
      </svg>
    );
  }
  if (name === 'chatgpt') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M12 3.5a4.2 4.2 0 0 1 3.9 2.6 4.2 4.2 0 0 1 4.2 5.4 4.2 4.2 0 0 1-1.6 6.2 4.2 4.2 0 0 1-6.5 2.8 4.2 4.2 0 0 1-6.5-2.8 4.2 4.2 0 0 1-1.6-6.2A4.2 4.2 0 0 1 8.1 6.1 4.2 4.2 0 0 1 12 3.5Z" />
        <circle cx="12" cy="12" r="2.7" />
      </svg>
    );
  }
  if (name === 'codex') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className}>
        <defs>
          <linearGradient id="cdxGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
        </defs>
        <path d="M10 8c-2.2 0-3 1.2-3 3v3c0 1.2-.8 2-2 2 1.2 0 2 .8 2 2v3c0 1.8.8 3 3 3" stroke="url(#cdxGrad)" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M22 8c2.2 0 3 1.2 3 3v3c0 1.2.8 2 2 2-1.2 0-2 .8-2 2v3c0 1.8-.8 3-3 3" stroke="url(#cdxGrad)" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="16" cy="16" r="3.4" stroke="#E0F2FE" strokeWidth="2.2" />
      </svg>
    );
  }
  if (name === 'vscode') {
    return (
      <svg viewBox="0 0 24 24" fill="#38BDF8" className={className}>
        <path d="M17.583 2.2 9.4 9.75 4.95 6.3 3 7.35v9.3l1.95 1.05 4.45-3.45 8.183 7.55L21 20.15V3.85l-3.417-1.65ZM17.5 16.5l-5.25-4.5 5.25-4.5v9Z" />
      </svg>
    );
  }
  if (name === 'antigravity') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className}>
        <ellipse cx="16" cy="16" rx="12" ry="5" transform="rotate(-25 16 16)" stroke="#C084FC" strokeWidth="2.2" />
        <ellipse cx="16" cy="16" rx="12" ry="5" transform="rotate(25 16 16)" stroke="#38BDF8" strokeWidth="2.2" />
        <circle cx="16" cy="16" r="4" fill="#E879F9" />
      </svg>
    );
  }
  if (name === 'escape') {
    return (
      <div className="w-7 h-7 rounded-lg bg-gradient-to-b from-slate-600 to-slate-800 border border-slate-400/50 shadow-inner flex items-center justify-center text-[10px] font-bold text-white tracking-tight">
        Esc
      </div>
    );
  }
  if (name === 'wispr') return <Mic className={`${className} text-rose-400`} />;
  if (name === 'mic-mute') return <MicOff className={className} />;
  if (name === 'terminal') return <Terminal className={`${className} text-amber-300`} />;
  if (name === 'hide-browser') return <EyeOff className={className} />;
  if (name === 'show-browser') return <Eye className={className} />;
  if (name === 'screenshot') return <Camera className={className} />;
  if (name === 'lock') return <Lock className={className} />;
  if (name === 'skull') return <Skull className={className} />;
  if (name === 'play-pause') return isPlaying ? <Pause className={className} /> : <Play className={className} />;
  if (name === 'tab-prev') return <ArrowLeft className={className} />;
  if (name === 'tab-next') return <ArrowRight className={className} />;
  if (name === 'mute') return <VolumeX className={className} />;
  if (name === 'globe') return <Globe className={className} />;
  if (name === 'zap') return <Zap className={className} />;
  return <Sparkles className={className} />;
}
