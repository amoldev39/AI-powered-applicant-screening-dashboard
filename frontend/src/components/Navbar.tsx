import React from 'react';
import { Sliders, Github, Users, Compass } from 'lucide-react';
import { LLMStatus } from '../types';

interface NavbarProps {
  llmStatus: LLMStatus | null;
  activeMode: 'ats' | 'studio';
  onModeChange: (mode: 'ats' | 'studio') => void;
  onOpenSettings: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  llmStatus,
  activeMode,
  onModeChange,
  onOpenSettings,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#232730] bg-[#0c0d0f]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand & Masthead */}
        <div className="flex items-center gap-3.5">
          <div className="w-8 h-8 rounded-lg bg-[#1a1c22] border border-[#2d323e] flex items-center justify-center text-white font-serif font-bold text-sm">
            ✦
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <span className="font-serif text-lg font-bold text-white tracking-tight">
                Atelier Screener
              </span>
              <span className="text-[10px] uppercase font-mono tracking-widest px-2 py-0.5 rounded bg-[#1c1e24] text-[#a0a5b5] border border-[#2a2e39]">
                Career Platform
              </span>
            </div>
          </div>
        </div>

        {/* Center: Mode Switcher */}
        <div className="flex items-center gap-1 bg-[#121418] p-1 rounded-lg border border-[#232730] font-mono text-xs">
          <button
            onClick={() => onModeChange('ats')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-semibold transition-all duration-150 ${
              activeMode === 'ats'
                ? 'bg-[#d97706] text-white shadow-sm'
                : 'text-[#8c92a0] hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Recruiter ATS</span>
          </button>

          <button
            onClick={() => onModeChange('studio')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-semibold transition-all duration-150 ${
              activeMode === 'studio'
                ? 'bg-[#d97706] text-white shadow-sm'
                : 'text-[#8c92a0] hover:text-white'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Career Studio</span>
          </button>
        </div>

        {/* Right Status & Controls */}
        <div className="flex items-center gap-3">
          {/* Active Model Indicator */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#14161a] border border-[#232730] text-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80]" />
            <span className="text-[#8c92a0] text-[11px]">Model:</span>
            <span className="font-mono text-xs text-white font-medium">
              {llmStatus?.model_in_use || 'Local Heuristic'}
            </span>
          </div>

          {/* Settings Trigger */}
          <button
            onClick={onOpenSettings}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14161a] hover:bg-[#1e2027] text-[#c0c5d0] hover:text-white border border-[#232730] hover:border-[#383d4c] text-xs font-medium transition-all duration-150"
          >
            <Sliders className="w-3.5 h-3.5 text-[#8c92a0]" />
            <span className="hidden md:inline">AI Config</span>
          </button>

          {/* GitHub link */}
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="p-2 rounded-lg bg-[#14161a] hover:bg-[#1e2027] text-[#8c92a0] hover:text-white border border-[#232730] hover:border-[#383d4c] transition-colors"
            title="Repository Source"
          >
            <Github className="w-4 h-4" />
          </a>
        </div>
      </div>
    </header>
  );
};
