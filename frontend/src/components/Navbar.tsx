import React from 'react';
import { Sliders, Cpu, Github, Layers } from 'lucide-react';
import { LLMStatus } from '../types';

interface NavbarProps {
  llmStatus: LLMStatus | null;
  onOpenSettings: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ llmStatus, onOpenSettings }) => {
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
                Candidate Screener
              </span>
              <span className="text-[10px] uppercase font-mono tracking-widest px-2 py-0.5 rounded bg-[#1c1e24] text-[#a0a5b5] border border-[#2a2e39]">
                Editorial ATS
              </span>
            </div>
            <p className="text-[11px] text-[#717684] font-medium hidden sm:block">
              Semantic Resume Parsing & Objective Rubric Evaluation
            </p>
          </div>
        </div>

        {/* Right Status & Controls */}
        <div className="flex items-center gap-3">
          {/* Active Model Indicator */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#14161a] border border-[#232730] text-xs">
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
            <span>AI Config</span>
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
