import React, { useState } from 'react';
import { Award, CheckSquare, Square, ExternalLink, Activity, Clock, ShieldCheck, AlertCircle } from 'lucide-react';
import { CertificationPath, ResumeHealthDiagnostics } from '../types';
import { SkillBadge } from './SkillBadge';

interface UpskillingRoadmapProps {
  certifications: CertificationPath[];
  checklist: string[];
  diagnostics: ResumeHealthDiagnostics;
}

export const UpskillingRoadmap: React.FC<UpskillingRoadmapProps> = ({
  certifications,
  checklist,
  diagnostics,
}) => {
  const [checkedItems, setCheckedItems] = useState<number[]>([]);

  const toggleCheck = (idx: number) => {
    setCheckedItems(prev =>
      prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]
    );
  };

  return (
    <div className="space-y-6">
      {/* Resume Health Diagnostics Overview Strip */}
      <div className="p-6 rounded-xl editorial-card bg-[#111317] border border-[#2d323e]">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-4 h-4 text-[#d97706]" />
          <h4 className="font-serif text-lg font-bold text-white tracking-tight">
            Resume Health & Market Readiness Diagnostics
          </h4>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-3.5 rounded-lg editorial-inset text-center font-mono">
            <span className="text-[10px] text-[#8c92a0] block uppercase tracking-wider">Market Readiness</span>
            <span className="text-xl font-bold text-[#4ade80]">{diagnostics.overall_market_readiness_score}%</span>
          </div>

          <div className="p-3.5 rounded-lg editorial-inset text-center font-mono">
            <span className="text-[10px] text-[#8c92a0] block uppercase tracking-wider">Metric Density</span>
            <span className="text-xl font-bold text-white">{diagnostics.quantifiable_metrics_density}%</span>
          </div>

          <div className="p-3.5 rounded-lg editorial-inset text-center font-mono">
            <span className="text-[10px] text-[#8c92a0] block uppercase tracking-wider">Action Verb Score</span>
            <span className="text-xl font-bold text-[#fbbf24]">{diagnostics.action_verb_diversity_score}/100</span>
          </div>

          <div className="p-3.5 rounded-lg editorial-inset text-center font-mono">
            <span className="text-[10px] text-[#8c92a0] block uppercase tracking-wider">Weak Bullets</span>
            <span className="text-xl font-bold text-[#f87171]">{diagnostics.weak_bullets_count} flagged</span>
          </div>
        </div>

        {diagnostics.recency_depth_warnings.length > 0 && (
          <div className="mt-4 p-3 rounded-lg bg-[#281318] border border-[#4a1d26] text-xs text-[#f87171] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-mono font-bold block text-[11px] uppercase">Recency & Depth Warning:</span>
              <p>{diagnostics.recency_depth_warnings[0]}</p>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* High-ROI Targeted Certification Path */}
        <div className="space-y-4">
          <div>
            <h4 className="font-serif text-lg font-bold text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-[#d97706]" />
              High-ROI Targeted Credentials
            </h4>
            <p className="text-xs text-[#8c92a0]">
              Certifications directly mapped to bridge your identified skill gaps.
            </p>
          </div>

          <div className="space-y-3">
            {certifications.map((cert, idx) => (
              <div
                key={idx}
                className="p-5 rounded-xl editorial-card bg-[#111317] border border-[#232730] space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#8c92a0] block">
                      {cert.provider}
                    </span>
                    <h5 className="font-serif font-bold text-sm text-white">
                      {cert.name}
                    </h5>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#181a20] text-[#dedede] border border-[#262a34]">
                    {cert.difficulty}
                  </span>
                </div>

                <p className="text-xs text-[#a0a5b5] leading-relaxed">
                  {cert.relevance_reason}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#1e2128]">
                  <div className="flex flex-wrap gap-1">
                    {cert.targeted_skills.map((s, sIdx) => (
                      <SkillBadge key={sIdx} skill={s} variant="bonus" size="sm" />
                    ))}
                  </div>

                  <div className="flex items-center gap-2 text-xs font-mono text-[#8c92a0]">
                    <Clock className="w-3 h-3 text-[#d97706]" />
                    <span>~{cert.estimated_prep_hours} hrs prep</span>
                    {cert.url && (
                      <a
                        href={cert.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#d97706] hover:underline flex items-center gap-0.5 ml-1"
                      >
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 1-Page ATS Tailoring Checklist */}
        <div className="space-y-4">
          <div>
            <h4 className="font-serif text-lg font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#4ade80]" />
              Role Tailoring Checklist
            </h4>
            <p className="text-xs text-[#8c92a0]">
              Action items to customize your resume specifically for top matched live openings.
            </p>
          </div>

          <div className="p-5 rounded-xl editorial-card bg-[#111317] border border-[#232730] space-y-3">
            {checklist.map((item, idx) => {
              const isChecked = checkedItems.includes(idx);
              return (
                <div
                  key={idx}
                  onClick={() => toggleCheck(idx)}
                  className={`p-3.5 rounded-lg border transition-all cursor-pointer flex items-start gap-3 ${
                    isChecked
                      ? 'bg-[#0f2316]/40 border-[#1a4027] text-[#a0a5b5] line-through'
                      : 'editorial-inset text-[#dedede] hover:border-[#383d4c]'
                  }`}
                >
                  <button className="mt-0.5 text-[#d97706] flex-shrink-0">
                    {isChecked ? (
                      <CheckSquare className="w-4 h-4 text-[#4ade80]" />
                    ) : (
                      <Square className="w-4 h-4 text-[#8c92a0]" />
                    )}
                  </button>
                  <p className="text-xs leading-relaxed font-sans">{item}</p>
                </div>
              );
            })}

            <div className="pt-3 border-t border-[#1e2128] text-right font-mono text-[11px] text-[#8c92a0]">
              {checkedItems.length} of {checklist.length} actions completed
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
