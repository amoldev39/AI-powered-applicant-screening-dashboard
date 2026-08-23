import React from 'react';
import { X, Scale, Award, CheckCircle2, AlertTriangle, HelpCircle } from 'lucide-react';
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-6xl max-h-[92vh] overflow-y-auto rounded-2xl glass-panel bg-slate-900 border border-slate-800 p-6 shadow-2xl">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-800">
          <div className="w-10 h-10 rounded-xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center text-brand-400">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-white">Side-by-Side Candidate Comparison</h2>
            <p className="text-xs text-slate-400">
              Comparing {comparison.candidates.length} candidates for role:{' '}
              <span className="font-semibold text-brand-400">{comparison.job_title}</span>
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
              className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-4 flex flex-col justify-between"
            >
              {/* Candidate Info & Score */}
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <h3 className="font-bold text-base text-white">{cand.candidate_name}</h3>
                    <p className="text-xs text-slate-400">
                      {cand.candidate_experience_years} Years Experience
                    </p>
                  </div>
                  <ScoreGauge score={cand.match_score} size="md" />
                </div>

                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 leading-relaxed mb-3">
                  <p className="font-medium text-slate-200">{cand.executive_summary}</p>
                </div>

                {/* Sub-scores */}
                <div className="grid grid-cols-3 gap-2 py-2 px-3 rounded-xl bg-slate-900/60 border border-slate-800/80 text-center text-xs mb-4">
                  <div>
                    <span className="text-[10px] text-slate-500 block">Tech</span>
                    <span className="font-bold text-white">{cand.technical_score}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Exp</span>
                    <span className="font-bold text-white">{cand.experience_score}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Edu</span>
                    <span className="font-bold text-white">{cand.education_score}</span>
                  </div>
                </div>

                {/* Matched Skills */}
                <div className="mb-3">
                  <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider block mb-1.5 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Matched Skills ({cand.matched_skills.length})
                  </span>
                  <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                    {cand.matched_skills.map((s, sIdx) => (
                      <SkillBadge key={sIdx} skill={s} variant="matched" size="sm" />
                    ))}
                  </div>
                </div>

                {/* Missing Skills */}
                <div className="mb-3">
                  <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider block mb-1.5 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Missing Skills ({cand.missing_critical_skills.length})
                  </span>
                  <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                    {cand.missing_critical_skills.length > 0 ? (
                      cand.missing_critical_skills.map((s, sIdx) => (
                        <SkillBadge key={sIdx} skill={s} variant="missing" size="sm" />
                      ))
                    ) : (
                      <span className="text-xs text-slate-500 italic">None</span>
                    )}
                  </div>
                </div>

                {/* Strengths */}
                <div className="mb-3">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Key Highlights
                  </span>
                  <ul className="text-xs text-slate-300 space-y-1">
                    {cand.strengths.slice(0, 2).map((str, sIdx) => (
                      <li key={sIdx} className="flex items-start gap-1.5">
                        <span className="text-emerald-400">•</span>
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
        <div className="mt-6 flex justify-end pt-4 border-t border-slate-800">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-colors"
          >
            Close Comparison
          </button>
        </div>
      </div>
    </div>
  );
};
