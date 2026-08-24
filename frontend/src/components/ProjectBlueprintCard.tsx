import React from 'react';
import { Layers, Cpu, CheckCircle2, Milestone, Sparkles, Clock, Compass } from 'lucide-react';
import { ProjectBlueprint } from '../types';
import { SkillBadge } from './SkillBadge';

interface ProjectBlueprintCardProps {
  blueprints: ProjectBlueprint[];
}

export const ProjectBlueprintCard: React.FC<ProjectBlueprintCardProps> = ({
  blueprints,
}) => {
  if (blueprints.length === 0) {
    return (
      <div className="p-8 rounded-xl editorial-card text-center">
        <Compass className="w-8 h-8 text-[#8c92a0] mx-auto mb-2" />
        <h4 className="font-serif text-base font-bold text-white">No Project Gaps Identified</h4>
        <p className="text-xs text-[#8c92a0]">Candidate already demonstrates full stack coverage across target roles.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h4 className="font-serif text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#d97706]" />
            Targeted Portfolio Project Blueprints
          </h4>
          <p className="text-xs text-[#a0a5b5] mt-0.5">
            Production-grade capstone projects engineered to prove hands-on mastery in your missing high-demand stack combos.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {blueprints.map((project, idx) => (
          <div
            key={idx}
            className="p-6 rounded-xl editorial-card bg-[#111317] border border-[#2d323e] space-y-5"
          >
            {/* Header: Title + Missing Skills Covered */}
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-4 border-b border-[#1e2128]">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#d97706] font-bold">
                    Target Track: {project.target_role_track}
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#1c1e24] text-[#8c92a0] border border-[#2a2e39]">
                    {project.difficulty}
                  </span>
                </div>

                <h3 className="font-serif text-xl font-bold text-white tracking-tight">
                  {project.project_title}
                </h3>

                <p className="text-xs text-[#a0a5b5] mt-1 font-sans leading-relaxed">
                  {project.architecture_overview}
                </p>
              </div>

              <div className="flex items-center gap-2 self-start md:self-auto text-xs font-mono text-[#8c92a0]">
                <Clock className="w-3.5 h-3.5 text-[#d97706]" />
                <span>Est. Time: {project.estimated_build_time}</span>
              </div>
            </div>

            {/* Targeted Missing Skills & Tech Stack */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-[#0f2316]/50 border border-[#1a4027]/60">
                <span className="text-[11px] font-mono text-[#4ade80] uppercase tracking-wider block mb-2 font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Bridges Skill Gaps:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {project.targeted_missing_skills.map((skill, sIdx) => (
                    <SkillBadge key={sIdx} skill={skill} variant="matched" size="sm" />
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-lg editorial-inset">
                <span className="text-[11px] font-mono text-[#8c92a0] uppercase tracking-wider block mb-2 font-semibold flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-[#d97706]" /> Architecture Tech Stack:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {project.tech_stack.map((tech, tIdx) => (
                    <SkillBadge key={tIdx} skill={tech} variant="neutral" size="sm" />
                  ))}
                </div>
              </div>
            </div>

            {/* Key Features & Milestones */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Features */}
              <div className="p-4 rounded-lg editorial-inset space-y-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-white font-semibold block">
                  Core Engineering Capabilities:
                </span>
                <ul className="space-y-1.5 text-xs text-[#c3c7d2]">
                  {project.key_features.map((feat, fIdx) => (
                    <li key={fIdx} className="flex items-start gap-2">
                      <span className="text-[#d97706] font-mono">•</span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Implementation Milestones */}
              <div className="p-4 rounded-lg editorial-inset space-y-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-white font-semibold block flex items-center gap-1.5">
                  <Milestone className="w-3.5 h-3.5 text-[#4ade80]" /> Build Roadmap:
                </span>
                <ul className="space-y-1.5 text-xs text-[#a0a5b5]">
                  {project.implementation_milestones.map((m, mIdx) => (
                    <li key={mIdx} className="flex items-start gap-2">
                      <span className="text-[#4ade80] font-mono text-[10px] mt-0.5">0{mIdx + 1}.</span>
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Resume & Interview Portfolio Pitch */}
            <div className="p-4 rounded-lg bg-[#14181f] border border-[#28303d]">
              <span className="text-[11px] font-mono uppercase tracking-widest text-[#d97706] font-semibold block mb-1 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> How to Frame This on Your Resume & In Interviews:
              </span>
              <p className="font-serif italic text-xs text-[#e2e5eb] leading-relaxed">
                "{project.portfolio_pitch}"
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
