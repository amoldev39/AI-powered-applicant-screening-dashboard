import React from 'react';
import { X, Scale, CheckCircle2, AlertTriangle } from 'lucide-react';
import { CandidateComparison } from '../types';
import { ScoreGauge } from './ScoreGauge';
import { SkillBadge } from './SkillBadge';

interface CandidateCompareModalProps {
  comparison: CandidateComparison | null;
  onClose: () => void;
}

export const CandidateCompareModal: React.FC<CandidateCompareModalProps> = ({
  comparison,
  onClose,
}) => {
  if (!comparison || comparison.candidates.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#090a0c]/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-6xl max-h-[92vh] overflow-y-auto rounded-xl editorial-card bg-[#111317] p-6 shadow-2xl">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg text-[#8c92a0] hover:text-white hover:bg-[#1c1e24] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#232730]">
          <div className="w-8 h-8 rounded-lg bg-[#181a20] border border-[#282d39] flex items-center justify-center text-[#d97706]">
            <Scale className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-serif text-xl font-bold text-white tracking-tight">
              Side-by-Side Comparative Audit
            </h2>
            <p className="text-xs text-[#8c92a0] font-mono">
              Evaluating {comparison.candidates.length} candidates for: <span className="text-[#d97706] font-sans font-medium">{comparison.job_title}</span>
            </p>
          </div>
        </div>

        {/* Multi-column grid */}
        <div
          className={`grid grid-cols-1 md:grid-cols-${Math.min(
            comparison.candidates.length,
            3
          )} gap-4`}
        >
          {comparison.candidates.map((cand, idx) => (
            <div
              key={idx}
              className="p-5 rounded-xl editorial-inset space-y-4 flex flex-col justify-between"
            >
              {/* Candidate Info & Score */}
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <h3 className="font-serif font-bold text-base text-white">{cand.candidate_name}</h3>
                    <p className="font-mono text-[11px] text-[#8c92a0]">
                      {cand.candidate_experience_years} Years Experience
                    </p>
                  </div>
                  <ScoreGauge score={cand.match_score} size="md" />
                </div>

                <div className="p-3 rounded-lg bg-[#0c0d10] border border-[#1e2128] text-xs text-[#c3c7d2] leading-relaxed mb-3">
                  <p className="font-serif italic text-xs text-[#dedede]">"{cand.executive_summary}"</p>
                </div>

                {/* Sub-scores */}
                <div className="grid grid-cols-3 gap-2 py-2 px-3 rounded-lg bg-[#0c0d10] border border-[#1e2128] text-center font-mono text-xs mb-4">
                  <div>
                    <span className="text-[10px] text-[#6b7280] block">Tech</span>
                    <span className="font-bold text-white">{cand.technical_score}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#6b7280] block">Exp</span>
                    <span className="font-bold text-white">{cand.experience_score}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#6b7280] block">Domain</span>
                    <span className="font-bold text-white">{cand.education_score}</span>
                  </div>
                </div>

                {/* Matched Skills */}
                <div className="mb-3">
                  <span className="text-[11px] font-mono font-semibold text-[#4ade80] uppercase tracking-wider block mb-1.5 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Matched ({cand.matched_skills.length})
                  </span>
                  <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                    {cand.matched_skills.map((s, sIdx) => (
                      <SkillBadge key={sIdx} skill={s} variant="matched" size="sm" />
                    ))}
                  </div>
                </div>

                {/* Missing Skills */}
                <div className="mb-3">
                  <span className="text-[11px] font-mono font-semibold text-[#f87171] uppercase tracking-wider block mb-1.5 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Skill Gaps ({cand.missing_critical_skills.length})
                  </span>
                  <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                    {cand.missing_critical_skills.length > 0 ? (
                      cand.missing_critical_skills.map((s, sIdx) => (
                        <SkillBadge key={sIdx} skill={s} variant="missing" size="sm" />
                      ))
                    ) : (
                      <span className="text-xs font-mono text-[#6b7280] italic">None</span>
                    )}
                  </div>
                </div>

                {/* Strengths */}
                <div className="mb-3">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[#8c92a0] block mb-1">
                    Key Highlights
                  </span>
                  <ul className="text-xs text-[#a0a5b5] space-y-1">
                    {cand.strengths.slice(0, 2).map((str, sIdx) => (
                      <li key={sIdx} className="flex items-start gap-1.5">
                        <span className="text-[#4ade80] font-mono">•</span>
                        <span>{str}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-6 flex justify-end pt-4 border-t border-[#232730]">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-[#181a20] hover:bg-[#252933] text-white text-xs font-mono font-bold transition-colors"
          >
            Close Comparison
          </button>
        </div>
      </div>
    </div>
  );
};
