import React, { useState } from 'react';
import { Briefcase, Plus, Users, MapPin, Clock, ChevronDown, Sparkles } from 'lucide-react';
import { Job } from '../types';
import { SkillBadge } from './SkillBadge';

interface JobSelectorProps {
  jobs: Job[];
  selectedJob: Job | null;
  onSelectJob: (job: Job) => void;
  onOpenCreateModal: () => void;
}

export const JobSelector: React.FC<JobSelectorProps> = ({
  jobs,
  selectedJob,
  onSelectJob,
  onOpenCreateModal,
}) => {
  const [showFullJD, setShowFullJD] = useState(false);

  return (
    <div className="rounded-2xl glass-panel p-5 mb-6 border border-slate-800 shadow-xl">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        {/* Left: Job selector dropdown & header */}
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs uppercase font-bold tracking-wider text-brand-400 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5" /> Target Job Position
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[280px]">
              <select
                value={selectedJob?.id || ''}
                onChange={(e) => {
                  const job = jobs.find((j) => j.id === e.target.value);
                  if (job) onSelectJob(job);
                }}
                className="w-full appearance-none px-4 py-2.5 rounded-xl bg-slate-850 bg-slate-900 border border-slate-700 text-white font-bold text-sm focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none pr-10 cursor-pointer shadow-inner"
              >
                {jobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {job.title} ({job.candidate_count || 0} evaluated)
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3.5 pointer-events-none" />
            </div>

            <button
              onClick={onOpenCreateModal}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 text-xs font-semibold transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4 text-brand-400" />
              <span>New Job Opening</span>
            </button>
          </div>
        </div>

        {/* Right: Quick metadata chips */}
        {selectedJob && (
          <div className="flex flex-wrap items-center gap-2 lg:justify-end text-xs text-slate-400">
            <span className="px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700/60 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400" /> {selectedJob.location}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700/60 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" /> {selectedJob.min_experience_years}+ Yrs Exp
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700/60 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-brand-400" /> {selectedJob.candidate_count || 0} Applicants
            </span>
          </div>
        )}
      </div>

      {/* Required & Preferred Skills list */}
      {selectedJob && (
        <div className="mt-4 pt-4 border-t border-slate-800/80">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-300">Required Stack:</span>
              {selectedJob.required_skills.length > 0 ? (
                selectedJob.required_skills.map((skill, idx) => (
                  <SkillBadge key={idx} skill={skill} variant="matched" size="sm" />
                ))
              ) : (
                <span className="text-xs text-slate-500">General Technical Assessment</span>
              )}
            </div>

            <button
              onClick={() => setShowFullJD(!showFullJD)}
              className="text-xs font-semibold text-brand-400 hover:text-brand-300 transition-colors self-start sm:self-auto"
            >
              {showFullJD ? 'Hide Full JD' : 'View Full Description'}
            </button>
          </div>

          {selectedJob.preferred_skills.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <span className="text-xs font-semibold text-slate-400">Preferred / Bonus:</span>
              {selectedJob.preferred_skills.map((skill, idx) => (
                <SkillBadge key={idx} skill={skill} variant="bonus" size="sm" />
              ))}
            </div>
          )}

          {showFullJD && (
            <div className="mt-3 p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 leading-relaxed font-mono whitespace-pre-wrap">
              {selectedJob.raw_description}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
