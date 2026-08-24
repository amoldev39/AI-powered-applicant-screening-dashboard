import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  FileCheck,
  Trophy,
  Activity,
  AlertCircle,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Navbar } from './components/Navbar';
import { JobSelector } from './components/JobSelector';
import { ResumeUploader } from './components/ResumeUploader';
import { CandidateLeaderboard } from './components/CandidateLeaderboard';
import { CandidateDetailModal } from './components/CandidateDetailModal';
import { CandidateCompareModal } from './components/CandidateCompareModal';
import { LLMSettingsModal } from './components/LLMSettingsModal';
import { CreateJobModal } from './components/CreateJobModal';
import { CareerReadinessStudio } from './components/CareerReadinessStudio';
import { api } from './services/api';
import {
  Job,
  Resume,
  JobLeaderboard,
  EvaluationDetail,
  CandidateComparison,
  LLMStatus,
  SystemStats,
  RoleTaxonomy,
} from './types';

export const App: React.FC = () => {
  const [activeMode, setActiveMode] = useState<'ats' | 'studio'>('ats');

  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedStudioResumeId, setSelectedStudioResumeId] = useState<string | null>(null);
  const [taxonomies, setTaxonomies] = useState<RoleTaxonomy[]>([]);

  const [leaderboard, setLeaderboard] = useState<JobLeaderboard | null>(null);
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [llmStatus, setLlmStatus] = useState<LLMStatus | null>(null);

  // Modals & Active Items
  const [isCreateJobOpen, setIsCreateJobOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [selectedEvaluation, setSelectedEvaluation] = useState<EvaluationDetail | null>(null);
  const [comparisonData, setComparisonData] = useState<CandidateComparison | null>(null);

  // Loading & Error States
  const [loading, setLoading] = useState(true);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Initial Data Fetch
  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const status = await api.getLLMStatus();
      setLlmStatus(status);

      let jobsList = await api.getJobs();
      if (jobsList.length === 0) {
        jobsList = await api.seedSampleJobs();
      }
      setJobs(jobsList);

      if (jobsList.length > 0) {
        setSelectedJob(jobsList[0]);
        fetchLeaderboard(jobsList[0].id);
      }

      // Fetch Resumes
      const rList = await api.getResumes();
      setResumes(rList);
      if (rList.length > 0) {
        setSelectedStudioResumeId(rList[0].id);
      }

      // Fetch Role Taxonomies
      const taxList = await api.getRoleTaxonomies();
      setTaxonomies(taxList);

      fetchStats();
    } catch (err: any) {
      setErrorMessage('Backend offline. Ensure FastAPI is running on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const s = await api.getStats();
      setStats(s);
      const rList = await api.getResumes();
      setResumes(rList);
    } catch (e) {
      // Ignore background stats error
    }
  };

  const fetchLeaderboard = async (jobId: string) => {
    try {
      const lb = await api.getLeaderboard(jobId);
      setLeaderboard(lb);
    } catch (err) {
      setLeaderboard(null);
    }
  };

  const handleSelectJob = (job: Job) => {
    setSelectedJob(job);
    fetchLeaderboard(job.id);
  };

  const handleJobCreated = (newJob: Job) => {
    setJobs((prev) => [newJob, ...prev]);
    setSelectedJob(newJob);
    fetchLeaderboard(newJob.id);
    fetchStats();
  };

  const handleUploadSuccess = (newResumes: Resume[]) => {
    fetchStats();
    if (newResumes.length > 0) {
      setSelectedStudioResumeId(newResumes[0].id);
    }
  };

  const handleBatchScreening = async () => {
    if (!selectedJob) return;

    setIsEvaluating(true);
    setErrorMessage(null);
    try {
      const updatedLeaderboard = await api.batchEvaluate(selectedJob.id);
      setLeaderboard(updatedLeaderboard);
      fetchStats();

      const updatedJobs = await api.getJobs();
      setJobs(updatedJobs);

      if (updatedLeaderboard.strong_fit_count > 0) {
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.6 },
        });
      }
    } catch (err: any) {
      setErrorMessage(err?.response?.data?.detail || err.message || 'Batch evaluation failed');
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleSelectCandidateForAudit = async (evaluationId: string) => {
    try {
      const detail = await api.getEvaluationDetail(evaluationId);
      setSelectedEvaluation(detail);
    } catch (err: any) {
      setErrorMessage('Failed to load candidate audit details.');
    }
  };

  const handleCompareSelected = async (evaluationIds: string[]) => {
    if (!selectedJob) return;
    try {
      const comp = await api.compareCandidates(selectedJob.id, evaluationIds);
      setComparisonData(comp);
    } catch (err: any) {
      setErrorMessage('Failed to generate candidate comparison.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0c0d0f] text-[#dedede]">
      {/* Navbar with Mode Switcher */}
      <Navbar
        llmStatus={llmStatus}
        activeMode={activeMode}
        onModeChange={(m) => setActiveMode(m)}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Error Alert */}
        {errorMessage && (
          <div className="p-3.5 rounded-lg bg-[#281318] border border-[#4a1d26] text-xs text-[#f87171] flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              onClick={() => setErrorMessage(null)}
              className="text-[#f87171] hover:text-white font-mono text-[11px]"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Global Statistics Strip */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div className="p-4 rounded-xl editorial-card flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-lg bg-[#181a20] border border-[#282d39] text-[#d97706] flex items-center justify-center">
                <Briefcase className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[#8c92a0] text-[11px] font-mono block">Active Openings</span>
                <span className="text-base font-serif font-bold text-white">{stats.total_jobs}</span>
              </div>
            </div>

            <div className="p-4 rounded-xl editorial-card flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-lg bg-[#181a20] border border-[#282d39] text-[#a0a5b5] flex items-center justify-center">
                <FileCheck className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[#8c92a0] text-[11px] font-mono block">Indexed Resumes</span>
                <span className="text-base font-serif font-bold text-white">{stats.total_resumes}</span>
              </div>
            </div>

            <div className="p-4 rounded-xl editorial-card flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-lg bg-[#181a20] border border-[#282d39] text-[#4ade80] flex items-center justify-center">
                <Trophy className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[#8c92a0] text-[11px] font-mono block">Evaluations</span>
                <span className="text-base font-serif font-bold text-white">{stats.total_evaluations}</span>
              </div>
            </div>

            <div className="p-4 rounded-xl editorial-card flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-lg bg-[#181a20] border border-[#282d39] text-[#fbbf24] flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[#8c92a0] text-[11px] font-mono block">Mean Score</span>
                <span className="text-base font-serif font-bold text-white">{stats.average_match_score || 0}/10</span>
              </div>
            </div>
          </div>
        )}

        {/* View Mode 1: Recruiter Screener & ATS */}
        {activeMode === 'ats' && (
          <div className="space-y-6">
            {/* Job Selector */}
            <JobSelector
              jobs={jobs}
              selectedJob={selectedJob}
              onSelectJob={handleSelectJob}
              onOpenCreateModal={() => setIsCreateJobOpen(true)}
            />

            {/* Resume Uploader */}
            <ResumeUploader
              onUploadSuccess={handleUploadSuccess}
              onTriggerBatchScreening={handleBatchScreening}
              isEvaluating={isEvaluating}
            />

            {/* Candidate Leaderboard */}
            <CandidateLeaderboard
              leaderboard={leaderboard}
              onSelectCandidate={handleSelectCandidateForAudit}
              onCompareSelected={handleCompareSelected}
            />
          </div>
        )}

        {/* View Mode 2: Candidate Career Readiness & Upskilling Studio */}
        {activeMode === 'studio' && (
          <CareerReadinessStudio
            resumes={resumes}
            taxonomies={taxonomies}
            selectedResumeId={selectedStudioResumeId}
            onSelectResume={(rId) => setSelectedStudioResumeId(rId)}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#1e2128] py-6 text-center text-xs text-[#6b7280] font-mono">
        Atelier Screener • Intelligent Career-Readiness & Dynamic Role-Matching Platform
      </footer>

      {/* Modals */}
      <CandidateDetailModal
        evaluation={selectedEvaluation}
        onClose={() => setSelectedEvaluation(null)}
      />

      <CandidateCompareModal
        comparison={comparisonData}
        onClose={() => setComparisonData(null)}
      />

      <CreateJobModal
        isOpen={isCreateJobOpen}
        onClose={() => setIsCreateJobOpen(false)}
        onJobCreated={handleJobCreated}
      />

      <LLMSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        currentStatus={llmStatus}
        onStatusUpdated={(st) => setLlmStatus(st)}
      />
    </div>
  );
};
