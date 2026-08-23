import React, { useState } from 'react';
import {
  X,
  User,
  Mail,
  Phone,
  Linkedin,
  Github,
  Award,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Briefcase,
  GraduationCap,
  Copy,
  Check,
  Sparkles,
} from 'lucide-react';
import { EvaluationDetail } from '../types';
import { SkillBadge } from './SkillBadge';
import { ScoreGauge } from './ScoreGauge';

interface CandidateDetailModalProps {
  evaluation: EvaluationDetail | null;
  onClose: () => void;
}

export const CandidateDetailModal: React.FC<CandidateDetailModalProps> = ({
  evaluation,
  onClose,
}) => {
  const [copiedQuestionIndex, setCopiedQuestionIndex] = useState<number | null>(null);

  if (!evaluation) return null;

  const copyQuestion = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedQuestionIndex(index);
    setTimeout(() => setCopiedQuestionIndex(null), 2000);
  };

  const getFitBadge = (fit: string) => {
    if (fit === 'STRONG_FIT') {
      return (
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Strong Fit
        </span>
      );
    }
    if (fit === 'MODERATE_FIT') {
      return (
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-400" /> Moderate Fit
        </span>
      );
    }
    return (
      <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30 flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-rose-400" /> Low Fit
      </span>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl glass-panel bg-slate-900 border border-slate-800 p-6 md:p-8 shadow-2xl">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Top Header Card */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-800">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center text-white text-xl font-extrabold shadow-lg shadow-brand-500/20">
              {evaluation.candidate_name.charAt(0)}
            </div>

            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-extrabold text-white">{evaluation.candidate_name}</h2>
                {getFitBadge(evaluation.fit_level)}
              </div>

              <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                Target Role: <span className="font-semibold text-slate-200">{evaluation.job_title}</span> • {evaluation.candidate_experience_years} Years Experience
              </p>

              {/* Contact Info Pills */}
              <div className="flex flex-wrap items-center gap-3 mt-2.5 text-xs text-slate-400">
                {evaluation.candidate_email && (
                  <span className="flex items-center gap-1 hover:text-slate-200">
                    <Mail className="w-3.5 h-3.5 text-brand-400" /> {evaluation.candidate_email}
                  </span>
                )}
                {evaluation.candidate_phone && (
                  <span className="flex items-center gap-1 hover:text-slate-200">
                    <Phone className="w-3.5 h-3.5 text-brand-400" /> {evaluation.candidate_phone}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Match Score Display */}
          <div className="flex items-center gap-4 bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800/80 self-start md:self-auto">
            <ScoreGauge score={evaluation.match_score} size="lg" />
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-3 text-slate-400">
                <span>Tech Stack:</span>
                <span className="font-bold text-white">{evaluation.technical_score}/10</span>
              </div>
              <div className="flex items-center justify-between gap-3 text-slate-400">
                <span>Experience:</span>
                <span className="font-bold text-white">{evaluation.experience_score}/10</span>
              </div>
              <div className="flex items-center justify-between gap-3 text-slate-400">
                <span>Education:</span>
                <span className="font-bold text-white">{evaluation.education_score}/10</span>
              </div>
            </div>
          </div>
        </div>

        {/* Executive Summary & Justification */}
        <div className="mt-6 space-y-4">
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
            <h3 className="text-xs uppercase font-bold tracking-wider text-brand-400 mb-1.5 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> AI Executive Summary
            </h3>
            <p className="text-sm text-slate-200 leading-relaxed">{evaluation.executive_summary}</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800/60">
            <h3 className="text-xs uppercase font-bold tracking-wider text-slate-400 mb-1.5">
              Score Breakdown & Justification
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">{evaluation.justification}</p>
          </div>
        </div>

        {/* Skill Gap Analysis Grid */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Matched Skills */}
          <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-900/40">
            <h3 className="text-xs uppercase font-bold tracking-wider text-emerald-400 mb-2 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Matched Skills ({evaluation.matched_skills.length})
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {evaluation.matched_skills.map((skill, idx) => (
                <SkillBadge key={idx} skill={skill} variant="matched" size="sm" />
              ))}
            </div>
          </div>

          {/* Missing Skills */}
          <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-900/40">
            <h3 className="text-xs uppercase font-bold tracking-wider text-rose-400 mb-2 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" /> Missing Critical Skills ({evaluation.missing_critical_skills.length})
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {evaluation.missing_critical_skills.length > 0 ? (
                evaluation.missing_critical_skills.map((skill, idx) => (
                  <SkillBadge key={idx} skill={skill} variant="missing" size="sm" />
                ))
              ) : (
                <span className="text-xs text-slate-400 italic">None — candidate meets all core requirements!</span>
              )}
            </div>
          </div>
        </div>

        {/* Strengths & Red Flags */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <h3 className="text-xs uppercase font-bold tracking-wider text-emerald-400 mb-2">
              Key Strengths
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-300">
              {evaluation.strengths.map((str, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">•</span>
                  <span>{str}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <h3 className="text-xs uppercase font-bold tracking-wider text-amber-400 mb-2">
              Potential Risks & Gaps
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-300">
              {evaluation.red_flags.length > 0 ? (
                evaluation.red_flags.map((flag, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-amber-400 font-bold">•</span>
                    <span>{flag}</span>
                  </li>
                ))
              ) : (
                <li className="text-xs text-slate-400 italic">No major red flags identified.</li>
              )}
            </ul>
          </div>
        </div>

        {/* Tailored Interview Questions */}
        {evaluation.interview_questions.length > 0 && (
          <div className="mt-6 p-4 rounded-xl bg-brand-950/20 border border-brand-900/40">
            <h3 className="text-xs uppercase font-bold tracking-wider text-brand-400 mb-3 flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4" /> AI-Generated Interview Questions
            </h3>
            <div className="space-y-2.5">
              {evaluation.interview_questions.map((q, idx) => (
                <div
                  key={idx}
                  className="flex items-start justify-between gap-3 p-3 rounded-lg bg-slate-950 border border-slate-800/80 text-xs text-slate-200"
                >
                  <p className="leading-relaxed font-medium">
                    <span className="text-brand-400 font-bold mr-1.5">Q{idx + 1}.</span> {q}
                  </p>
                  <button
                    onClick={() => copyQuestion(q, idx)}
                    className="p-1 text-slate-400 hover:text-white transition-colors flex-shrink-0"
                    title="Copy Question"
                  >
                    {copiedQuestionIndex === idx ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Work Experience & Education Timeline */}
        {evaluation.structured_data && (
          <div className="mt-6 pt-6 border-t border-slate-800 space-y-6">
            {evaluation.structured_data.experience && evaluation.structured_data.experience.length > 0 && (
              <div>
                <h3 className="text-xs uppercase font-bold tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-brand-400" /> Parsed Work Experience
                </h3>
                <div className="space-y-3">
                  {evaluation.structured_data.experience.map((exp, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs">
                      <div className="flex items-center justify-between font-bold text-slate-200">
                        <span>{exp.title}</span>
                        <span className="text-slate-400 text-[11px] font-normal">{exp.duration}</span>
                      </div>
                      <p className="text-brand-400 font-medium mt-0.5">{exp.company}</p>
                      {exp.responsibilities && exp.responsibilities.length > 0 && (
                        <ul className="mt-2 space-y-1 text-slate-400">
                          {exp.responsibilities.map((r, rIdx) => (
                            <li key={rIdx} className="flex items-start gap-1.5">
                              <span className="text-slate-600">•</span>
                              <span>{r}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {evaluation.structured_data.education && evaluation.structured_data.education.length > 0 && (
              <div>
                <h3 className="text-xs uppercase font-bold tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4 text-indigo-400" /> Education & Degrees
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {evaluation.structured_data.education.map((edu, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs">
                      <p className="font-bold text-slate-200">{edu.degree}</p>
                      <p className="text-slate-400">{edu.institution}</p>
                      {edu.grad_year && <p className="text-[11px] text-slate-500 mt-1">Class of {edu.grad_year}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-8 flex items-center justify-end pt-4 border-t border-slate-800">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-colors"
          >
            Close Audit Report
          </button>
        </div>
      </div>
    </div>
  );
};
