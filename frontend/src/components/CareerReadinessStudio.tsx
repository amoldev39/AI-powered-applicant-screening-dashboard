import React, { useState, useEffect } from 'react';
import {
  Compass,
  Wand2,
  Layers,
  Award,
  Users,
  Loader2,
  AlertCircle,
  Sparkles,
  ChevronDown
} from 'lucide-react';
import { Resume, RoleTaxonomy, CareerReadinessReport } from '../types';
import { MultiRoleMatchRadar } from './MultiRoleMatchRadar';
import { BulletPointOptimizer } from './BulletPointOptimizer';
import { ProjectBlueprintCard } from './ProjectBlueprintCard';
import { UpskillingRoadmap } from './UpskillingRoadmap';
import { api } from '../services/api';

interface CareerReadinessStudioProps {
  resumes: Resume[];
  taxonomies: RoleTaxonomy[];
  selectedResumeId: string | null;
  onSelectResume: (resumeId: string) => void;
}

export const CareerReadinessStudio: React.FC<CareerReadinessStudioProps> = ({
  resumes,
  taxonomies,
  selectedResumeId,
  onSelectResume,
}) => {
  const [activeTab, setActiveTab] = useState<'matrix' | 'bullets' | 'blueprints' | 'roadmap'>('matrix');
  const [report, setReport] = useState<CareerReadinessReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (selectedResumeId) {
      loadReport(selectedResumeId);
    } else if (resumes.length > 0) {
      onSelectResume(resumes[0].id);
    }
  }, [selectedResumeId, resumes]);

  const loadReport = async (resumeId: string) => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const data = await api.getCareerReadinessReport(resumeId);
      setReport(data);
    } catch (err: any) {
      setErrorMessage(err?.response?.data?.detail || err.message || 'Failed to generate career readiness report');
    } finally {
      setLoading(false);
    }
  };

  if (resumes.length === 0) {
    return (
      <div className="editorial-card rounded-xl p-12 text-center">
        <Compass className="w-10 h-10 mx-auto mb-3 text-[#d97706]" />
        <h3 className="font-serif text-lg font-bold text-white mb-1">No Candidate Resumes Indexed</h3>
        <p className="text-xs text-[#8c92a0] max-w-md mx-auto">
          Switch to the Screener view to upload candidate resumes, then return to the Studio for multi-track gap diagnostics.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Studio Header & Candidate Switcher */}
      <div className="editorial-card rounded-xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[11px] font-mono uppercase tracking-widest text-[#d97706] font-semibold flex items-center gap-1">
                ✦ Candidate Studio & Upskilling Engine
              </span>
            </div>
            <h2 className="font-serif text-2xl font-bold text-white tracking-tight">
              Career-Readiness & Multi-Role Pipeline
            </h2>
            <p className="text-xs text-[#8c92a0] mt-0.5">
              Dynamic role taxonomy matching, Google XYZ bullet rewriting, and missing skill blueprints
            </p>
          </div>

          {/* Candidate Dropdown Selector */}
          <div className="flex items-center gap-3">
            <div className="relative min-w-[260px]">
              <select
                value={selectedResumeId || ''}
                onChange={(e) => onSelectResume(e.target.value)}
                className="w-full appearance-none px-4 py-2.5 rounded-lg bg-[#0a0b0d] border border-[#262a34] text-white font-serif text-sm focus:border-[#d97706] outline-none pr-10 cursor-pointer"
              >
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.candidate_name} ({r.total_experience_years} yrs exp)
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#8c92a0] absolute right-3 top-3 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Studio Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 mt-6 pt-4 border-t border-[#1e2128]">
          <button
            onClick={() => setActiveTab('matrix')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-xs font-semibold transition-all duration-150 ${
              activeTab === 'matrix'
                ? 'bg-[#d97706] text-white shadow-sm'
                : 'bg-[#14161a] text-[#8c92a0] hover:text-white border border-[#232730]'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>1. Cross-Track Matrix</span>
          </button>

          <button
            onClick={() => setActiveTab('bullets')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-xs font-semibold transition-all duration-150 ${
              activeTab === 'bullets'
                ? 'bg-[#d97706] text-white shadow-sm'
                : 'bg-[#14161a] text-[#8c92a0] hover:text-white border border-[#232730]'
            }`}
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>2. Google XYZ Rewriter</span>
          </button>

          <button
            onClick={() => setActiveTab('blueprints')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-xs font-semibold transition-all duration-150 ${
              activeTab === 'blueprints'
                ? 'bg-[#d97706] text-white shadow-sm'
                : 'bg-[#14161a] text-[#8c92a0] hover:text-white border border-[#232730]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>3. Project Blueprints</span>
          </button>

          <button
            onClick={() => setActiveTab('roadmap')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-xs font-semibold transition-all duration-150 ${
              activeTab === 'roadmap'
                ? 'bg-[#d97706] text-white shadow-sm'
                : 'bg-[#14161a] text-[#8c92a0] hover:text-white border border-[#232730]'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>4. Upskilling Roadmap</span>
          </button>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="editorial-card rounded-xl p-12 text-center space-y-3">
          <Loader2 className="w-8 h-8 mx-auto animate-spin text-[#d97706]" />
          <h4 className="font-serif text-base font-bold text-white">Analyzing Multi-Track Career Pipeline...</h4>
          <p className="text-xs text-[#8c92a0] font-mono">
            Benchmarking skills against 6 tech tracks and synthesizing Google XYZ revisions.
          </p>
        </div>
      )}

      {/* Error Message */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-[#281318] border border-[#4a1d26] text-xs text-[#f87171] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Tab Content */}
      {!loading && report && (
        <div>
          {activeTab === 'matrix' && (
            <MultiRoleMatchRadar
              primaryTrack={report.primary_track_match}
              allTracks={report.multi_track_comparisons}
              taxonomies={taxonomies}
              onSelectTrackForBlueprints={() => setActiveTab('blueprints')}
            />
          )}

          {activeTab === 'bullets' && (
            <BulletPointOptimizer
              optimizations={report.bullet_optimizations}
              candidateName={report.candidate_name}
            />
          )}

          {activeTab === 'blueprints' && (
            <ProjectBlueprintCard
              blueprints={report.project_blueprints}
            />
          )}

          {activeTab === 'roadmap' && (
            <UpskillingRoadmap
              certifications={report.certification_roadmap}
              checklist={report.tailoring_checklist}
              diagnostics={report.diagnostics}
            />
          )}
        </div>
      )}
    </div>
  );
};
