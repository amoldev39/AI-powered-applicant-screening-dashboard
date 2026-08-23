import React, { useState } from 'react';
import { X, Briefcase, Plus, AlertCircle } from 'lucide-react';
import { Job } from '../types';
import { api } from '../services/api';

interface CreateJobModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJobCreated: (job: Job) => void;
}

export const CreateJobModal: React.FC<CreateJobModalProps> = ({
  isOpen,
  onClose,
  onJobCreated,
}) => {
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [location, setLocation] = useState('Remote');
  const [employmentType, setEmploymentType] = useState('Full-time');
  const [minExp, setMinExp] = useState('3.0');
  const [requiredSkillsInput, setRequiredSkillsInput] = useState('');
  const [preferredSkillsInput, setPreferredSkillsInput] = useState('');
  const [rawDescription, setRawDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !rawDescription.trim()) {
      setErrorMsg('Please provide a job title and description.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    const reqSkills = requiredSkillsInput
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const prefSkills = preferredSkillsInput
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    try {
      const newJob = await api.createJob({
        title: title.trim(),
        department: department.trim(),
        location: location.trim(),
        employment_type: employmentType.trim(),
        min_experience_years: parseFloat(minExp) || 0.0,
        required_skills: reqSkills,
        preferred_skills: prefSkills,
        raw_description: rawDescription.trim(),
      });
      onJobCreated(newJob);
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.detail || err.message || 'Failed to create job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#090a0c]/85 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl editorial-card bg-[#111317] p-6 md:p-7 shadow-2xl">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-[#8c92a0] hover:text-white hover:bg-[#1c1e24] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 rounded-lg bg-[#181a20] border border-[#282d39] flex items-center justify-center text-[#d97706]">
            <Briefcase className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-serif text-xl font-bold text-white tracking-tight">Create Job Opening</h3>
            <p className="text-xs text-[#8c92a0]">Define evaluation rubrics and core required stack</p>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-lg bg-[#281318] border border-[#4a1d26] text-xs text-[#f87171] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-[#8c92a0] mb-1.5">
                Role Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Senior Backend Engineer"
                className="w-full px-3.5 py-2 rounded-lg editorial-inset text-white text-xs outline-none focus:border-[#d97706]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#8c92a0] mb-1.5">
                Department
              </label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="Engineering / Data Platform"
                className="w-full px-3.5 py-2 rounded-lg editorial-inset text-white text-xs outline-none focus:border-[#d97706]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-mono text-[#8c92a0] mb-1.5">
                Workplace
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Remote / Hybrid"
                className="w-full px-3.5 py-2 rounded-lg editorial-inset text-white text-xs outline-none focus:border-[#d97706]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#8c92a0] mb-1.5">
                Type
              </label>
              <select
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg editorial-inset text-white text-xs outline-none focus:border-[#d97706]"
              >
                <option value="Full-time">Full-time</option>
                <option value="Contract">Contract</option>
                <option value="Part-time">Part-time</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono text-[#8c92a0] mb-1.5">
                Min Experience
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={minExp}
                onChange={(e) => setMinExp(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg editorial-inset text-white text-xs outline-none focus:border-[#d97706]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-[#8c92a0] mb-1.5">
              Core Skills (Comma separated)
            </label>
            <input
              type="text"
              value={requiredSkillsInput}
              onChange={(e) => setRequiredSkillsInput(e.target.value)}
              placeholder="Python, FastAPI, PostgreSQL, Docker, AWS"
              className="w-full px-3.5 py-2 rounded-lg editorial-inset text-white text-xs outline-none focus:border-[#d97706]"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-[#8c92a0] mb-1.5">
              Bonus Skills (Comma separated)
            </label>
            <input
              type="text"
              value={preferredSkillsInput}
              onChange={(e) => setPreferredSkillsInput(e.target.value)}
              placeholder="Kubernetes, Redis, Terraform, CI/CD"
              className="w-full px-3.5 py-2 rounded-lg editorial-inset text-white text-xs outline-none focus:border-[#d97706]"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-[#8c92a0] mb-1.5">
              Full Job Description *
            </label>
            <textarea
              required
              rows={5}
              value={rawDescription}
              onChange={(e) => setRawDescription(e.target.value)}
              placeholder="Paste the full job requirements, duties, and qualifications..."
              className="w-full px-3.5 py-2.5 rounded-lg editorial-inset text-white text-xs outline-none resize-none font-mono focus:border-[#d97706]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#232730]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-[#181a20] hover:bg-[#252933] text-[#c3c7d2] text-xs font-mono transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-lg bg-[#d97706] hover:bg-[#b45309] text-white text-xs font-bold transition-all disabled:opacity-50 flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              {loading ? 'Publishing...' : 'Publish Opening'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
