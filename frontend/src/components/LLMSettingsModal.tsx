import React, { useState } from 'react';
import { X, Sliders, Check, AlertCircle, Sparkles, Key } from 'lucide-react';
import { LLMStatus } from '../types';
import { api } from '../services/api';

interface LLMSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentStatus: LLMStatus | null;
  onStatusUpdated: (status: LLMStatus) => void;
}

export const LLMSettingsModal: React.FC<LLMSettingsModalProps> = ({
  isOpen,
  onClose,
  currentStatus,
  onStatusUpdated,
}) => {
  const [geminiKey, setGeminiKey] = useState('');
  const [openaiKey, setOpenaiKey] = useState('');
  const [preferredProvider, setPreferredProvider] = useState(currentStatus?.active_provider || 'auto');
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    setSaveSuccess(false);

    try {
      const res = await api.updateLLMConfig({
        gemini_api_key: geminiKey.trim() || undefined,
        openai_api_key: openaiKey.trim() || undefined,
        preferred_provider: preferredProvider,
      });
      onStatusUpdated(res.status);
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
      }, 3000);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update configuration');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#090a0c]/85 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg rounded-xl editorial-card bg-[#111317] p-6 shadow-2xl">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-[#8c92a0] hover:text-white hover:bg-[#1c1e24] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-lg bg-[#181a20] border border-[#282d39] flex items-center justify-center text-[#d97706]">
            <Key className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-serif text-xl font-bold text-white tracking-tight">AI Engine Settings</h3>
            <p className="text-xs text-[#8c92a0]">Connect Gemini / OpenAI or use local semantic heuristics</p>
          </div>
        </div>

        {/* Active Engine Summary */}
        <div className="mb-5 p-3 rounded-lg editorial-inset flex items-center justify-between text-xs font-mono">
          <div className="flex items-center gap-2">
            <span className="text-[#8c92a0]">Active Engine:</span>
            <span className="font-bold text-white uppercase">{currentStatus?.active_provider || 'Local Heuristic AI'}</span>
          </div>
          <span className="px-2 py-0.5 rounded bg-[#0f2316] text-[#4ade80] font-semibold border border-[#1a4027]">
            Online
          </span>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          {/* Gemini API Key */}
          <div>
            <div className="flex items-center justify-between mb-1.5 font-mono">
              <label className="block text-xs font-semibold text-[#dedede]">
                Google Gemini API Key
              </label>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-[#d97706] hover:underline"
              >
                Get Free Gemini Key ↗
              </a>
            </div>
            <input
              type="password"
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full px-3.5 py-2 rounded-lg editorial-inset text-white text-xs font-mono outline-none focus:border-[#d97706]"
            />
          </div>

          {/* OpenAI API Key */}
          <div>
            <div className="flex items-center justify-between mb-1.5 font-mono">
              <label className="block text-xs font-semibold text-[#dedede]">
                OpenAI API Key (Optional)
              </label>
              <a
                href="https://platform.openai.com/api-keys"
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-[#8c92a0] hover:underline"
              >
                Get OpenAI Key ↗
              </a>
            </div>
            <input
              type="password"
              value={openaiKey}
              onChange={(e) => setOpenaiKey(e.target.value)}
              placeholder="sk-proj-..."
              className="w-full px-3.5 py-2 rounded-lg editorial-inset text-white text-xs font-mono outline-none focus:border-[#d97706]"
            />
          </div>

          <div className="p-3 rounded-lg bg-[#0c0d10] border border-[#1e2128] text-xs text-[#a0a5b5] leading-relaxed">
            💡 <strong>Zero-Setup Offline Execution:</strong> Without API keys, the system executes high-speed deterministic scoring based on normalized skill token matching and experience calculations.
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-[#281318] border border-[#4a1d26] text-xs text-[#f87171] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {saveSuccess && (
            <div className="p-3 rounded-lg bg-[#0f2316] border border-[#1a4027] text-xs text-[#4ade80] flex items-center gap-2">
              <Check className="w-4 h-4 flex-shrink-0" />
              <span>Configuration applied successfully.</span>
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-[#181a20] hover:bg-[#252933] text-[#c3c7d2] text-xs font-mono transition-colors"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-[#d97706] hover:bg-[#b45309] text-white text-xs font-bold transition-all disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Apply Config'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
