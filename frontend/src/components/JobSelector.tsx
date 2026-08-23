import React, { useState } from 'react';
import { Plus, MapPin, Clock, Users, ChevronDown, BookOpen, Layers } from 'lucide-react';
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
    <div className="editorial-card rounded-xl p-6 mb-6">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
        {/* Left: Job Selection & Meta */}
        <div className="flex-1 space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono uppercase tracking-widest text-[#d97706] font-semibold flex items-center gap-1.5">
              ● Active Role Opening
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[300px]">
              <select
                value={selectedJob?.id || ''}
                onChange={(e) => {
                  const job = jobs.find((j) => j.id === e.target.value);
                  if (job) onSelectJob(job);
                }}
                className="w-full appearance-none px-4 py-2.5 rounded-lg bg-[#0a0b0d] border border-[#262a34] text-white font-serif text-base focus:border-[#d97706] outline-none pr-10 cursor-pointer"
              >
                {jobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {job.title} — {job.department}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#8c92a0] absolute right-3 top-3.5 pointer-events-none" />
            </div>

            <button
              onClick={onOpenCreateModal}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#181a20] hover:bg-[#232731] text-[#e0e3eb] border border-[#2b303d] text-xs font-semibold transition-all duration-150"
            >
              <Plus className="w-4 h-4 text-[#d97706]" />
              <span>Post New Role</span>
            </button>
          </div>
        </div>

        {/* Right: Metadata Pills */}
        {selectedJob && (
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium lg:justify-end">
            <span className="px-3 py-1.5 rounded-lg bg-[#0a0b0d] border border-[#232730] text-[#9ca3af] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#6b7280]" /> {selectedJob.location}
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-[#0a0b0d] border border-[#232730] text-[#9ca3af] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#6b7280]" /> {selectedJob.min_experience_years}+ Yrs Exp
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-[#0a0b0d] border border-[#232730] text-white font-mono flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#d97706]" /> {selectedJob.candidate_count || 0} Evaluated
            </span>
          </div>
        )}
      </div>

      {/* Skills Matrix & View Details */}
      {selectedJob && (
        <div className="mt-5 pt-4 border-t border-[#1e2128]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono uppercase tracking-wider text-[#8c92a0]">
                Core Stack:
              </span>
              {selectedJob.required_skills.length > 0 ? (
                selectedJob.required_skills.map((skill, idx) => (
                  <SkillBadge key={idx} skill={skill} variant="matched" size="sm" />
                ))
              ) : (
                <span className="text-xs text-[#6b7280] italic">General Technical Assessment</span>
              )}
            </div>

            <button
              onClick={() => setShowFullJD(!showFullJD)}
              className="text-xs font-semibold text-[#d97706] hover:text-[#f59e0b] transition-colors self-start sm:self-auto flex items-center gap-1"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{showFullJD ? 'Collapse Spec' : 'Read Full Spec'}</span>
            </button>
          </div>

          {selectedJob.preferred_skills.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <span className="text-xs font-mono uppercase tracking-wider text-[#6b7280]">
                Bonus Stack:
              </span>
              {selectedJob.preferred_skills.map((skill, idx) => (
                <SkillBadge key={idx} skill={skill} variant="bonus" size="sm" />
              ))}
            </div>
          )}

          {showFullJD && (
            <div className="mt-4 p-5 rounded-lg editorial-inset text-xs text-[#c3c7d2] leading-relaxed font-mono whitespace-pre-wrap">
              {selectedJob.raw_description}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
