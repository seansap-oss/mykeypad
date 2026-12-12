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
  Rocket,
  Zap,
  VolumeX,
} from 'lucide-react';

export default function BrandIcon({ name, className = 'w-6 h-6', isPlaying = false }) {
  if (name === 'vscode') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M17.583 2.2 9.4 9.75 4.95 6.3 3 7.35v9.3l1.95 1.05 4.45-3.45 8.183 7.55L21 20.15V3.85l-3.417-1.65ZM17.5 16.5l-5.25-4.5 5.25-4.5v9Z" />
      </svg>
    );
  }
  if (name === 'chatgpt') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={className}>
        <path d="M4 12v0M8 8v8M12 5v14M16 8v8M20 12v0" />
      </svg>
    );
  }
  if (name === 'gemini') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M12 2c.6 5.2 4.8 9.4 10 10-5.2.6-9.4 4.8-10 10-.6-5.2-4.8-9.4-10-10 5.2-.6 9.4-4.8 10-10Z" />
      </svg>
    );
  }
  if (name === 'antigravity') {
    return <Rocket className={className} />;
  }
  if (name === 'wispr') {
    return <Mic className={className} />;
  }
  if (name === 'mic-mute') {
    return <MicOff className={className} />;
  }
  if (name === 'terminal') {
    return <Terminal className={className} />;
  }
  if (name === 'hide-browser') {
    return <EyeOff className={className} />;
  }
  if (name === 'show-browser') {
    return <Eye className={className} />;
  }
  if (name === 'screenshot') {
    return <Camera className={className} />;
  }
  if (name === 'lock') {
    return <Lock className={className} />;
  }
  if (name === 'skull') {
    return <Skull className={className} />;
  }
  if (name === 'play-pause') {
    return isPlaying ? <Pause className={className} /> : <Play className={className} />;
  }
  if (name === 'tab-prev') {
    return <ArrowLeft className={className} />;
  }
  if (name === 'tab-next') {
    return <ArrowRight className={className} />;
  }
  if (name === 'mute') {
    return <VolumeX className={className} />;
  }
  if (name === 'globe') {
    return <Globe className={className} />;
  }
  if (name === 'zap') {
    return <Zap className={className} />;
  }
  return <Sparkles className={className} />;
}
