import axios from 'axios';
import {
  Job,
  Resume,
  JobLeaderboard,
  EvaluationDetail,
  CandidateComparison,
  LLMStatus,
  SystemStats,
  RoleTaxonomy,
  CareerReadinessReport,
  SingleBulletOptimizeResponse
} from '../types';

const API_BASE = '/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const api = {
  // Jobs
  getJobs: async (): Promise<Job[]> => {
    const res = await apiClient.get<Job[]>('/jobs/');
    return res.data;
  },

  getJob: async (jobId: string): Promise<Job> => {
    const res = await apiClient.get<Job>(`/jobs/${jobId}`);
    return res.data;
  },

  createJob: async (job: Partial<Job>): Promise<Job> => {
    const res = await apiClient.post<Job>('/jobs/', job);
    return res.data;
  },

  deleteJob: async (jobId: string): Promise<void> => {
    await apiClient.delete(`/jobs/${jobId}`);
  },

  seedSampleJobs: async (): Promise<Job[]> => {
    const res = await apiClient.post<Job[]>('/jobs/seed-sample-jobs');
    return res.data;
  },

  // Resumes
  uploadResumes: async (files: File[]): Promise<{ message: string; uploaded_count: number; resumes: Resume[] }> => {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });
    const res = await apiClient.post('/resumes/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },

  getResumes: async (): Promise<Resume[]> => {
    const res = await apiClient.get<Resume[]>('/resumes/');
    return res.data;
  },

  getResume: async (resumeId: string): Promise<Resume> => {
    const res = await apiClient.get<Resume>(`/resumes/${resumeId}`);
    return res.data;
  },

  deleteResume: async (resumeId: string): Promise<void> => {
    await apiClient.delete(`/resumes/${resumeId}`);
  },

  // Evaluations
  evaluateCandidate: async (jobId: string, resumeId: string): Promise<EvaluationDetail> => {
    const res = await apiClient.post<EvaluationDetail>('/evaluations/evaluate-single', {
      job_id: jobId,
      resume_id: resumeId,
    });
    return res.data;
  },

  batchEvaluate: async (jobId: string, resumeIds?: string[]): Promise<JobLeaderboard> => {
    const res = await apiClient.post<JobLeaderboard>('/evaluations/batch-evaluate', {
      job_id: jobId,
      resume_ids: resumeIds,
    });
    return res.data;
  },

  getLeaderboard: async (jobId: string): Promise<JobLeaderboard> => {
    const res = await apiClient.get<JobLeaderboard>(`/evaluations/job/${jobId}/leaderboard`);
    return res.data;
  },

  getEvaluationDetail: async (evaluationId: string): Promise<EvaluationDetail> => {
    const res = await apiClient.get<EvaluationDetail>(`/evaluations/${evaluationId}`);
    return res.data;
  },

  compareCandidates: async (jobId: string, evaluationIds: string[]): Promise<CandidateComparison> => {
    const res = await apiClient.post<CandidateComparison>('/evaluations/compare', {
      job_id: jobId,
      evaluation_ids: evaluationIds,
    });
    return res.data;
  },

  // Career Readiness & Upskilling
  getRoleTaxonomies: async (): Promise<RoleTaxonomy[]> => {
    const res = await apiClient.get<RoleTaxonomy[]>('/career/tracks');
    return res.data;
  },

  getCareerReadinessReport: async (resumeId: string): Promise<CareerReadinessReport> => {
    const res = await apiClient.get<CareerReadinessReport>(`/career/readiness-report/${resumeId}`);
    return res.data;
  },

  optimizeBullet: async (bulletPoint: string, targetRole?: string, skillsUsed?: string[]): Promise<SingleBulletOptimizeResponse> => {
    const res = await apiClient.post<SingleBulletOptimizeResponse>('/career/optimize-bullet', {
      bullet_point: bulletPoint,
      target_role: targetRole,
      skills_used: skillsUsed,
    });
    return res.data;
  },

  // Analytics & LLM
  getStats: async (): Promise<SystemStats> => {
    const res = await apiClient.get<SystemStats>('/analytics/stats');
    return res.data;
  },

  getLLMStatus: async (): Promise<LLMStatus> => {
    const res = await apiClient.get<LLMStatus>('/analytics/llm/status');
    return res.data;
  },

  updateLLMConfig: async (config: {
    gemini_api_key?: string;
    openai_api_key?: string;
    preferred_provider?: string;
  }): Promise<{ message: string; status: LLMStatus }> => {
    const res = await apiClient.post('/analytics/llm/config', config);
    return res.data;
  },

  getExportCsvUrl: (jobId: string): string => {
    return `${API_BASE}/analytics/export/${jobId}/csv`;
  },

  getExportJsonUrl: (jobId: string): string => {
    return `${API_BASE}/analytics/export/${jobId}/json`;
  },
};
