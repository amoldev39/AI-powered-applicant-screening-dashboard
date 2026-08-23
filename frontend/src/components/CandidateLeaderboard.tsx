import React, { useState } from 'react';
import {
  Search,
  FileSpreadsheet,
  FileJson,
  Eye,
  Scale,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { JobLeaderboard } from '../types';
import { ScoreGauge } from './ScoreGauge';
import { SkillBadge } from './SkillBadge';
import { api } from '../services/api';

interface CandidateLeaderboardProps {
  leaderboard: JobLeaderboard | null;
  onSelectCandidate: (evaluationId: string) => void;
  onCompareSelected: (evaluationIds: string[]) => void;
}

export const CandidateLeaderboard: React.FC<CandidateLeaderboardProps> = ({
  leaderboard,
  onSelectCandidate,
  onCompareSelected,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [fitFilter, setFitFilter] = useState<'ALL' | 'STRONG_FIT' | 'MODERATE_FIT' | 'LOW_FIT'>('ALL');
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);

  if (!leaderboard || leaderboard.candidates.length === 0) {
    return (
      <div className="editorial-card rounded-xl p-12 text-center">
        <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-[#181a20] border border-[#262a34] flex items-center justify-center text-[#8c92a0]">
          ✦
        </div>
        <h3 className="font-serif text-lg font-bold text-white mb-1">No Evaluated Applicants Yet</h3>
        <p className="text-xs text-[#8c92a0] max-w-md mx-auto">
          Upload resumes above and click <span className="text-[#d97706] font-medium">Run Semantic Screening</span> to rank candidates against the role rubric.
        </p>
      </div>
    );
  }

  const filteredCandidates = leaderboard.candidates.filter((c) => {
    const matchesSearch =
      c.candidate_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.matched_skills.some((s) => s.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesFit = fitFilter === 'ALL' || c.fit_level === fitFilter;
    return matchesSearch && matchesFit;
  });

  const toggleCompare = (evalId: string) => {
    setSelectedForCompare((prev) =>
      prev.includes(evalId) ? prev.filter((id) => id !== evalId) : [...prev, evalId]
    );
  };

  const getFitBadge = (fit: string) => {
    if (fit === 'STRONG_FIT') {
      return (
        <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-[#0f2316] text-[#4ade80] border border-[#1a4027]">
          Strong Fit
        </span>
      );
    }
    if (fit === 'MODERATE_FIT') {
      return (
        <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-[#251d10] text-[#fbbf24] border border-[#4a3617]">
          Moderate Fit
        </span>
      );
    }
    return (
      <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-[#281318] text-[#f87171] border border-[#4a1d26]">
        Low Fit
      </span>
    );
  };

  return (
    <div className="editorial-card rounded-xl p-6 space-y-5">
      {/* Header & Metrics Summary */}
      <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="font-serif text-xl font-bold text-white tracking-tight">
              Ranked Candidate Shortlist
            </h2>
            <span className="font-mono text-xs text-[#8c92a0] px-2 py-0.5 rounded bg-[#16181d] border border-[#232730]">
              {leaderboard.total_evaluated} Applicants
            </span>
          </div>
          <p className="text-xs text-[#8c92a0] mt-1">
            Calculated across technical compatibility, seniority depth, and domain relevance
          </p>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center gap-2">
          <a
            href={api.getExportCsvUrl(leaderboard.job_id)}
            download
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#181a20] hover:bg-[#232731] text-[#c3c7d2] border border-[#282d39] text-xs font-mono font-medium transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#4ade80]" />
            <span>CSV</span>
          </a>
          <a
            href={api.getExportJsonUrl(leaderboard.job_id)}
            download
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#181a20] hover:bg-[#232731] text-[#c3c7d2] border border-[#282d39] text-xs font-mono font-medium transition-colors"
          >
            <FileJson className="w-3.5 h-3.5 text-[#d97706]" />
            <span>JSON</span>
          </a>
        </div>
      </div>

      {/* Metric Breakdown Stats */}
      <div className="grid grid-cols-3 gap-3 p-3.5 rounded-lg editorial-inset text-xs">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#4ade80]" />
          <div>
            <span className="text-[#8c92a0] block text-[11px] font-mono">Strong Fit</span>
            <span className="font-mono font-bold text-white text-sm">{leaderboard.strong_fit_count}</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#fbbf24]" />
          <div>
            <span className="text-[#8c92a0] block text-[11px] font-mono">Moderate Fit</span>
            <span className="font-mono font-bold text-white text-sm">{leaderboard.moderate_fit_count}</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#f87171]" />
          <div>
            <span className="text-[#8c92a0] block text-[11px] font-mono">Low Fit</span>
            <span className="font-mono font-bold text-white text-sm">{leaderboard.low_fit_count}</span>
          </div>
        </div>
      </div>

      {/* Controls: Search, Filter, Compare */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          {/* Search Box */}
          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#6b7280] absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter by name or skill..."
              className="w-full pl-8 pr-3.5 py-1.5 rounded-lg bg-[#090a0c] border border-[#232730] text-xs text-white focus:border-[#d97706] outline-none"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1 bg-[#090a0c] p-1 rounded-lg border border-[#232730] text-xs">
            {(['ALL', 'STRONG_FIT', 'MODERATE_FIT', 'LOW_FIT'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setFitFilter(filter)}
                className={`px-2.5 py-1 rounded font-mono text-[11px] font-medium transition-colors ${
                  fitFilter === filter
                    ? 'bg-[#232730] text-white'
                    : 'text-[#8c92a0] hover:text-white'
                }`}
              >
                {filter === 'ALL' ? 'All' : filter.replace('_FIT', '')}
              </button>
            ))}
          </div>
        </div>

        {/* Compare Action */}
        {selectedForCompare.length >= 2 && (
          <button
            onClick={() => onCompareSelected(selectedForCompare)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#d97706] hover:bg-[#b45309] text-white text-xs font-bold transition-all shadow-sm"
          >
            <Scale className="w-3.5 h-3.5" />
            <span>Compare ({selectedForCompare.length})</span>
          </button>
        )}
      </div>

      {/* Candidate Table */}
      <div className="overflow-x-auto rounded-lg border border-[#232730] bg-[#090a0c]/60">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#121418] text-[#8c92a0] uppercase font-mono tracking-wider text-[10px] border-b border-[#232730]">
            <tr>
              <th className="py-3 px-4 w-12">#</th>
              <th className="py-3 px-4">Candidate</th>
              <th className="py-3 px-4">Score</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 hidden md:table-cell">Matched Skills</th>
              <th className="py-3 px-4 hidden lg:table-cell">Skill Gaps</th>
              <th className="py-3 px-4 text-right">Audit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1e2128]">
            {filteredCandidates.map((cand, idx) => {
              const isFirst = idx === 0 && cand.fit_level === 'STRONG_FIT';
              const isSelected = selectedForCompare.includes(cand.evaluation_id);

              return (
                <tr
                  key={cand.evaluation_id}
                  onClick={() => onSelectCandidate(cand.evaluation_id)}
                  className={`hover:bg-[#15171c] transition-colors cursor-pointer ${
                    isSelected ? 'bg-[#181d26]' : ''
                  }`}
                >
                  {/* Rank / Compare checkbox */}
                  <td className="py-3.5 px-4 font-mono text-xs text-[#6b7280]" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleCompare(cand.evaluation_id)}
                        className="rounded border-[#2d323e] bg-[#121418] text-[#d97706] focus:ring-0 cursor-pointer"
                      />
                      <span className={`${isFirst ? 'text-[#fbbf24] font-bold' : ''}`}>
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                  </td>

                  {/* Candidate Name & Exp */}
                  <td className="py-3.5 px-4">
                    <div className="font-serif font-bold text-white text-sm tracking-tight">
                      {cand.candidate_name}
                    </div>
                    <div className="text-[11px] text-[#8c92a0]">
                      {cand.total_experience_years} Yrs Exp • {cand.email || 'No email'}
                    </div>
                  </td>

                  {/* Score */}
                  <td className="py-3.5 px-4">
                    <ScoreGauge score={cand.match_score} size="md" showPercentage />
                  </td>

                  {/* Fit Level Badge */}
                  <td className="py-3.5 px-4">{getFitBadge(cand.fit_level)}</td>

                  {/* Matched Skills */}
                  <td className="py-3.5 px-4 hidden md:table-cell">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {cand.matched_skills.slice(0, 3).map((skill, sIdx) => (
                        <SkillBadge key={sIdx} skill={skill} variant="matched" size="sm" />
                      ))}
                      {cand.matched_skills.length > 3 && (
                        <span className="text-[10px] font-mono text-[#6b7280] self-center">
                          +{cand.matched_skills.length - 3}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Missing Gaps */}
                  <td className="py-3.5 px-4 hidden lg:table-cell">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {cand.missing_critical_skills.length > 0 ? (
                        cand.missing_critical_skills.slice(0, 2).map((skill, sIdx) => (
                          <SkillBadge key={sIdx} skill={skill} variant="missing" size="sm" />
                        ))
                      ) : (
                        <span className="text-[11px] font-mono text-[#6b7280] italic">None</span>
                      )}
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectCandidate(cand.evaluation_id);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#181a20] hover:bg-[#252933] text-[#e0e3eb] font-mono text-xs transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#8c92a0]" />
                      <span>Review</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
