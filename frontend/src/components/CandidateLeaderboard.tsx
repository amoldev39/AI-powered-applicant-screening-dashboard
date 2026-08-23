import React, { useState } from 'react';
import {
  Trophy,
  Search,
  Filter,
  Download,
  Eye,
  Scale,
  CheckCircle2,
  AlertTriangle,
  FileSpreadsheet,
  FileJson,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { JobLeaderboard, LeaderboardItem } from '../types';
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
      <div className="rounded-2xl glass-panel p-12 text-center border border-slate-800 shadow-xl">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-center text-slate-400">
          <Trophy className="w-8 h-8" />
        </div>
        <h3 className="text-base font-bold text-white mb-1">No Evaluated Candidates Yet</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto">
          Upload resumes above and click <span className="text-brand-400 font-semibold">Run AI Match Screening</span> to rank applicants against this job opening.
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

  const triggerCelebrate = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  const getFitBadge = (fit: string) => {
    if (fit === 'STRONG_FIT') {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
          Strong Fit
        </span>
      );
    }
    if (fit === 'MODERATE_FIT') {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
          Moderate Fit
        </span>
      );
    }
    return (
      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
        Low Fit
      </span>
    );
  };

  return (
    <div className="rounded-2xl glass-panel p-6 border border-slate-800 shadow-xl space-y-5">
      {/* Header & Metric Summary */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              Candidate Shortlist & Leaderboard
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-bold text-xs border border-slate-700">
              {leaderboard.total_evaluated} Applicants
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Ranked by AI semantic match score, hard skills alignment, and seniority rubric
          </p>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center gap-2">
          <a
            href={api.getExportCsvUrl(leaderboard.job_id)}
            download
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export CSV</span>
          </a>
          <a
            href={api.getExportJsonUrl(leaderboard.job_id)}
            download
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors"
          >
            <FileJson className="w-3.5 h-3.5 text-brand-400" />
            <span>Export JSON</span>
          </a>
        </div>
      </div>

      {/* Fit Metric Breakdown Bars */}
      <div className="grid grid-cols-3 gap-3 p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 text-xs">
        <div className="flex items-center gap-2.5">
          <span className="w-3 h-3 rounded-full bg-emerald-400 flex-shrink-0" />
          <div>
            <span className="text-slate-400 block text-[11px]">Strong Fits</span>
            <span className="font-bold text-white text-sm">{leaderboard.strong_fit_count}</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="w-3 h-3 rounded-full bg-amber-400 flex-shrink-0" />
          <div>
            <span className="text-slate-400 block text-[11px]">Moderate Fits</span>
            <span className="font-bold text-white text-sm">{leaderboard.moderate_fit_count}</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="w-3 h-3 rounded-full bg-rose-400 flex-shrink-0" />
          <div>
            <span className="text-slate-400 block text-[11px]">Low Fits</span>
            <span className="font-bold text-white text-sm">{leaderboard.low_fit_count}</span>
          </div>
        </div>
      </div>

      {/* Controls: Search, Fit Filter, Compare Trigger */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* Search Box */}
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search candidate or skill..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:border-brand-500 outline-none"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            {(['ALL', 'STRONG_FIT', 'MODERATE_FIT', 'LOW_FIT'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setFitFilter(filter)}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                  fitFilter === filter
                    ? 'bg-brand-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {filter === 'ALL' ? 'All' : filter.replace('_FIT', '')}
              </button>
            ))}
          </div>
        </div>

        {/* Compare action */}
        {selectedForCompare.length >= 2 && (
          <button
            onClick={() => onCompareSelected(selectedForCompare)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold transition-all shadow-lg shadow-brand-600/30"
          >
            <Scale className="w-4 h-4" />
            <span>Compare ({selectedForCompare.length})</span>
          </button>
        )}
      </div>

      {/* Candidate Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/40">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-900/90 text-slate-400 uppercase tracking-wider font-bold text-[10px] border-b border-slate-800">
            <tr>
              <th className="py-3.5 px-4 w-10">#</th>
              <th className="py-3.5 px-4">Candidate</th>
              <th className="py-3.5 px-4">Match Score</th>
              <th className="py-3.5 px-4">Fit Level</th>
              <th className="py-3.5 px-4 hidden md:table-cell">Matched Skills</th>
              <th className="py-3.5 px-4 hidden lg:table-cell">Missing Gaps</th>
              <th className="py-3.5 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filteredCandidates.map((cand, idx) => {
              const isFirst = idx === 0 && cand.fit_level === 'STRONG_FIT';
              const isSelected = selectedForCompare.includes(cand.evaluation_id);

              return (
                <tr
                  key={cand.evaluation_id}
                  onClick={() => onSelectCandidate(cand.evaluation_id)}
                  className={`hover:bg-slate-850/80 hover:bg-slate-800/40 transition-colors cursor-pointer ${
                    isSelected ? 'bg-brand-950/20' : ''
                  }`}
                >
                  {/* Rank / Compare checkbox */}
                  <td className="py-4 px-4 font-bold text-slate-400" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleCompare(cand.evaluation_id)}
                        className="rounded border-slate-700 bg-slate-900 text-brand-500 focus:ring-0 cursor-pointer"
                      />
                      <span className={`${isFirst ? 'text-amber-400 font-extrabold flex items-center gap-0.5' : ''}`}>
                        {isFirst && <Sparkles className="w-3.5 h-3.5 inline" />}
                        {idx + 1}
                      </span>
                    </div>
                  </td>

                  {/* Candidate Name & Exp */}
                  <td className="py-4 px-4">
                    <div className="font-bold text-slate-100 text-sm">{cand.candidate_name}</div>
                    <div className="text-[11px] text-slate-400">
                      {cand.total_experience_years} Yrs Exp • {cand.email || 'No email provided'}
                    </div>
                  </td>

                  {/* Score */}
                  <td className="py-4 px-4">
                    <ScoreGauge score={cand.match_score} size="md" showPercentage />
                  </td>

                  {/* Fit Level Badge */}
                  <td className="py-4 px-4">{getFitBadge(cand.fit_level)}</td>

                  {/* Matched Skills */}
                  <td className="py-4 px-4 hidden md:table-cell">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {cand.matched_skills.slice(0, 3).map((skill, sIdx) => (
                        <SkillBadge key={sIdx} skill={skill} variant="matched" size="sm" />
                      ))}
                      {cand.matched_skills.length > 3 && (
                        <span className="text-[10px] text-slate-500 font-medium self-center">
                          +{cand.matched_skills.length - 3} more
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Missing Gaps */}
                  <td className="py-4 px-4 hidden lg:table-cell">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {cand.missing_critical_skills.length > 0 ? (
                        cand.missing_critical_skills.slice(0, 2).map((skill, sIdx) => (
                          <SkillBadge key={sIdx} skill={skill} variant="missing" size="sm" />
                        ))
                      ) : (
                        <span className="text-[11px] text-slate-500 italic">No major gaps</span>
                      )}
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="py-4 px-4 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectCandidate(cand.evaluation_id);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-brand-600 text-slate-200 hover:text-white font-semibold transition-colors text-xs"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Audit</span>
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
