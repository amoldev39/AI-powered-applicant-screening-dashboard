import React, { useState } from 'react';
import {
  X,
  Mail,
  Phone,
  CheckCircle2,
  AlertTriangle,
  Briefcase,
  GraduationCap,
  Copy,
  Check,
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
        <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded bg-[#0f2316] text-[#4ade80] border border-[#1a4027]">
          ● Strong Fit
        </span>
      );
    }
    if (fit === 'MODERATE_FIT') {
      return (
        <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded bg-[#251d10] text-[#fbbf24] border border-[#4a3617]">
          ● Moderate Fit
        </span>
      );
    }
    return (
      <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded bg-[#281318] text-[#f87171] border border-[#4a1d26]">
        ● Low Fit
      </span>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#090a0c]/85 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-xl editorial-card bg-[#111317] p-6 md:p-8 shadow-2xl">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-lg text-[#8c92a0] hover:text-white hover:bg-[#1c1e24] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Top Case Study Header */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-[#232730]">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="font-serif text-2xl font-bold text-white tracking-tight">
                {evaluation.candidate_name}
              </h2>
              {getFitBadge(evaluation.fit_level)}
            </div>

            <p className="text-xs text-[#8c92a0] mt-1.5 font-mono">
              Target Opening: <span className="text-white font-medium">{evaluation.job_title}</span> • {evaluation.candidate_experience_years} Years Experience
            </p>

            {/* Contact Pills */}
            <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-[#8c92a0]">
              {evaluation.candidate_email && (
                <span className="flex items-center gap-1.5 font-mono">
                  <Mail className="w-3.5 h-3.5 text-[#6b7280]" /> {evaluation.candidate_email}
                </span>
              )}
              {evaluation.candidate_phone && (
                <span className="flex items-center gap-1.5 font-mono">
                  <Phone className="w-3.5 h-3.5 text-[#6b7280]" /> {evaluation.candidate_phone}
                </span>
              )}
            </div>
          </div>

          {/* Match Score Display */}
          <div className="flex items-center gap-4 bg-[#090a0c] p-4 rounded-xl border border-[#232730] self-start md:self-auto">
            <ScoreGauge score={evaluation.match_score} size="lg" />
            <div className="space-y-1.5 text-xs font-mono">
              <div className="flex items-center justify-between gap-4 text-[#8c92a0]">
                <span>Technical:</span>
                <span className="font-bold text-white">{evaluation.technical_score}/10</span>
              </div>
              <div className="flex items-center justify-between gap-4 text-[#8c92a0]">
                <span>Experience:</span>
                <span className="font-bold text-white">{evaluation.experience_score}/10</span>
              </div>
              <div className="flex items-center justify-between gap-4 text-[#8c92a0]">
                <span>Domain:</span>
                <span className="font-bold text-white">{evaluation.education_score}/10</span>
              </div>
            </div>
          </div>
        </div>

        {/* Executive Assessment & Rubric Breakdown */}
        <div className="mt-6 space-y-4">
          <div className="p-5 rounded-lg editorial-inset">
            <h3 className="text-[11px] font-mono uppercase tracking-widest text-[#d97706] mb-2 font-semibold">
              Executive Evaluation Summary
            </h3>
            <p className="font-serif italic text-base text-[#e0e3eb] leading-relaxed">
              "{evaluation.executive_summary}"
            </p>
          </div>

          <div className="p-4 rounded-lg bg-[#0c0d10] border border-[#1e2128]">
            <h3 className="text-[11px] font-mono uppercase tracking-widest text-[#8c92a0] mb-1.5 font-semibold">
              Scoring Justification & Evidence
            </h3>
            <p className="text-xs text-[#b8bcc8] leading-relaxed font-sans">
              {evaluation.justification}
            </p>
          </div>
        </div>

        {/* Skill Gap Analysis Grid */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Matched Skills */}
          <div className="p-4 rounded-lg bg-[#0a140e] border border-[#153320]">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#4ade80] mb-2.5 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> Matched Skills ({evaluation.matched_skills.length})
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {evaluation.matched_skills.map((skill, idx) => (
                <SkillBadge key={idx} skill={skill} variant="matched" size="sm" />
              ))}
            </div>
          </div>

          {/* Missing Skills */}
          <div className="p-4 rounded-lg bg-[#190c0e] border border-[#3b151b]">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#f87171] mb-2.5 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" /> Missing Core Requirements ({evaluation.missing_critical_skills.length})
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {evaluation.missing_critical_skills.length > 0 ? (
                evaluation.missing_critical_skills.map((skill, idx) => (
                  <SkillBadge key={idx} skill={skill} variant="missing" size="sm" />
                ))
              ) : (
                <span className="text-xs font-mono text-[#8c92a0] italic">None — full core alignment.</span>
              )}
            </div>
          </div>
        </div>

        {/* Strengths & Red Flags */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-lg editorial-inset">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#4ade80] mb-2">
              Demonstrated Strengths
            </h3>
            <ul className="space-y-1.5 text-xs text-[#c3c7d2]">
              {evaluation.strengths.map((str, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-[#4ade80] font-mono">•</span>
                  <span>{str}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-lg editorial-inset">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#fbbf24] mb-2">
              Potential Risks / Skill Gaps
            </h3>
            <ul className="space-y-1.5 text-xs text-[#c3c7d2]">
              {evaluation.red_flags.length > 0 ? (
                evaluation.red_flags.map((flag, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-[#fbbf24] font-mono">•</span>
                    <span>{flag}</span>
                  </li>
                ))
              ) : (
                <li className="text-xs font-mono text-[#8c92a0] italic">No major red flags identified.</li>
              )}
            </ul>
          </div>
        </div>

        {/* Tailored Interview Questions */}
        {evaluation.interview_questions.length > 0 && (
          <div className="mt-6 p-5 rounded-lg bg-[#0c0d10] border border-[#1e2128]">
            <h3 className="text-xs font-mono uppercase tracking-widest text-[#d97706] mb-3 font-semibold">
              Tailored Technical Interview Inquiries
            </h3>
            <div className="space-y-2.5">
              {evaluation.interview_questions.map((q, idx) => (
                <div
                  key={idx}
                  className="flex items-start justify-between gap-3 p-3 rounded-lg editorial-inset text-xs text-[#dedede]"
                >
                  <p className="leading-relaxed font-sans">
                    <span className="font-mono text-[#d97706] font-bold mr-1.5">0{idx + 1}.</span> {q}
                  </p>
                  <button
                    onClick={() => copyQuestion(q, idx)}
                    className="p-1 text-[#8c92a0] hover:text-white transition-colors flex-shrink-0"
                    title="Copy Question"
                  >
                    {copiedQuestionIndex === idx ? (
                      <Check className="w-3.5 h-3.5 text-[#4ade80]" />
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
          <div className="mt-6 pt-6 border-t border-[#232730] space-y-6">
            {evaluation.structured_data.experience && evaluation.structured_data.experience.length > 0 && (
              <div>
                <h3 className="text-xs font-mono uppercase tracking-widest text-[#8c92a0] mb-3 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-[#d97706]" /> Extracted Career History
                </h3>
                <div className="space-y-3">
                  {evaluation.structured_data.experience.map((exp, idx) => (
                    <div key={idx} className="p-3.5 rounded-lg editorial-inset text-xs">
                      <div className="flex items-center justify-between font-bold text-white font-serif text-sm">
                        <span>{exp.title}</span>
                        <span className="text-[#8c92a0] text-xs font-mono font-normal">{exp.duration}</span>
                      </div>
                      <p className="text-[#d97706] text-xs font-mono mt-0.5">{exp.company}</p>
                      {exp.responsibilities && exp.responsibilities.length > 0 && (
                        <ul className="mt-2 space-y-1 text-[#a0a5b5]">
                          {exp.responsibilities.map((r, rIdx) => (
                            <li key={rIdx} className="flex items-start gap-1.5">
                              <span className="text-[#474c5b]">•</span>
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
                <h3 className="text-xs font-mono uppercase tracking-widest text-[#8c92a0] mb-3 flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-[#8c92a0]" /> Academic Credentials
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {evaluation.structured_data.education.map((edu, idx) => (
                    <div key={idx} className="p-3 rounded-lg editorial-inset text-xs">
                      <p className="font-serif font-bold text-white">{edu.degree}</p>
                      <p className="text-[#8c92a0] text-[11px] font-mono mt-0.5">{edu.institution}</p>
                      {edu.grad_year && <p className="font-mono text-[10px] text-[#6b7280] mt-1">{edu.grad_year}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-8 flex items-center justify-end pt-4 border-t border-[#232730]">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-[#181a20] hover:bg-[#252933] text-white text-xs font-mono font-bold transition-colors"
          >
            Close Audit
          </button>
        </div>
      </div>
    </div>
  );
};
