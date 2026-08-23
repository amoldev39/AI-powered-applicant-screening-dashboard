import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Users,
  Briefcase,
  Trophy,
  Activity,
  Layers,
  AlertCircle,
  FileCheck,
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
import { api } from './services/api';
import {
  Job,
  Resume,
  JobLeaderboard,
  EvaluationDetail,
  CandidateComparison,
  LLMStatus,
  SystemStats,
} from './types';

export const App: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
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
      // 1. Fetch LLM status
      const status = await api.getLLMStatus();
      setLlmStatus(status);

      // 2. Fetch Jobs (or seed if empty)
      let jobsList = await api.getJobs();
      if (jobsList.length === 0) {
        jobsList = await api.seedSampleJobs();
      }
      setJobs(jobsList);

      if (jobsList.length > 0) {
        setSelectedJob(jobsList[0]);
        // Fetch Leaderboard for first job
        fetchLeaderboard(jobsList[0].id);
      }

      // 3. Fetch Stats
      fetchStats();
    } catch (err: any) {
      setErrorMessage('Could not connect to backend server. Make sure FastAPI is running on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const s = await api.getStats();
      setStats(s);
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
  };

  const handleBatchScreening = async () => {
    if (!selectedJob) return;

    setIsEvaluating(true);
    setErrorMessage(null);
    try {
      const updatedLeaderboard = await api.batchEvaluate(selectedJob.id);
      setLeaderboard(updatedLeaderboard);
      fetchStats();

      // Refresh job applicant count
      const updatedJobs = await api.getJobs();
      setJobs(updatedJobs);

      // Trigger confetti if strong fit found!
      if (updatedLeaderboard.strong_fit_count > 0) {
        confetti({
          particleCount: 120,
          spread: 80,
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
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      {/* Navbar */}
      <Navbar
        llmStatus={llmStatus}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Error Alert */}
        {errorMessage && (
          <div className="p-4 rounded-2xl bg-rose-950/60 border border-rose-800/80 text-xs text-rose-300 flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              onClick={() => setErrorMessage(null)}
              className="text-rose-400 hover:text-white font-bold"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Top Summary Stats Bar */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl glass-panel border border-slate-800 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-500/15 text-brand-400 flex items-center justify-center">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <span className="text-slate-400 text-xs block">Active Jobs</span>
                <span className="text-lg font-extrabold text-white">{stats.total_jobs}</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl glass-panel border border-slate-800 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center">
                <FileCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-slate-400 text-xs block">Parsed Resumes</span>
                <span className="text-lg font-extrabold text-white">{stats.total_resumes}</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl glass-panel border border-slate-800 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <span className="text-slate-400 text-xs block">Evaluations Done</span>
                <span className="text-lg font-extrabold text-white">{stats.total_evaluations}</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl glass-panel border border-slate-800 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <span className="text-slate-400 text-xs block">Avg Match Score</span>
                <span className="text-lg font-extrabold text-white">{stats.average_match_score || 0}/10</span>
              </div>
            </div>
          </div>
        )}

        {/* Target Job Selector */}
        <JobSelector
          jobs={jobs}
          selectedJob={selectedJob}
          onSelectJob={handleSelectJob}
          onOpenCreateModal={() => setIsCreateJobOpen(true)}
        />

        {/* Resume Ingestion & Upload Component */}
        <ResumeUploader
          onUploadSuccess={handleUploadSuccess}
          onTriggerBatchScreening={handleBatchScreening}
          isEvaluating={isEvaluating}
        />

        {/* Ranked Candidate Leaderboard */}
        <CandidateLeaderboard
          leaderboard={leaderboard}
          onSelectCandidate={handleSelectCandidateForAudit}
          onCompareSelected={handleCompareSelected}
        />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-6 text-center text-xs text-slate-500">
        Smart Resume Screener & ATS • Powered by FastAPI & Multi-LLM Semantic Rubric Engine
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
