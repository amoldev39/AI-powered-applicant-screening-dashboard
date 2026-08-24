import React, { useState } from 'react';
import { Sparkles, Copy, Check, AlertCircle, Wand2, Loader2, ArrowRight, CheckCircle2 } from 'lucide-react';
import { BulletOptimization } from '../types';
import { api } from '../services/api';

interface BulletPointOptimizerProps {
  optimizations: BulletOptimization[];
  candidateName: string;
}

export const BulletPointOptimizer: React.FC<BulletPointOptimizerProps> = ({
  optimizations,
  candidateName,
}) => {
  const [copiedIndex, setCopiedIndex] = useState<string | null>(null);

  // Live sandbox state
  const [customBullet, setCustomBullet] = useState('');
  const [customRole, setCustomRole] = useState('Senior Backend Engineer');
  const [optimizing, setOptimizing] = useState(false);
  const [customResult, setCustomResult] = useState<BulletOptimization | null>(null);
  const [customError, setCustomError] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(id);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleOptimizeCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customBullet.trim()) return;

    setOptimizing(true);
    setCustomError(null);
    try {
      const res = await api.optimizeBullet(customBullet, customRole);
      setCustomResult({
        original_bullet: res.original_bullet,
        impact_score: res.impact_score,
        detected_deficiencies: res.detected_deficiencies,
        xyz_rewrites: res.xyz_rewrites,
        suggested_action_verb: res.suggested_action_verb,
        suggested_metrics: ["35% latency drop", "99.95% uptime", "3.2x throughput"]
      });
    } catch (err: any) {
      setCustomError(err?.message || 'Failed to optimize bullet point');
    } finally {
      setOptimizing(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return 'text-[#4ade80] bg-[#0f2316] border-[#1a4027]';
    if (score >= 50) return 'text-[#fbbf24] bg-[#251d10] border-[#4a3617]';
    return 'text-[#f87171] bg-[#281318] border-[#4a1d26]';
  };

  return (
    <div className="space-y-6">
      {/* Editorial Explainer Card */}
      <div className="p-5 rounded-xl editorial-inset border border-[#232730]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="font-serif text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <Wand2 className="w-4 h-4 text-[#d97706]" />
              Google XYZ / STAR Impact Optimizer
            </h4>
            <p className="text-xs text-[#a0a5b5] mt-0.5">
              Transform passive duty-based statements into high-impact outcome metrics:
              <span className="font-mono text-[#dedede] block mt-1">
                "Accomplished <span className="text-[#d97706]">[X]</span> as measured by <span className="text-[#4ade80]">[Y]</span>, by doing <span className="text-[#fbbf24]">[Z]</span>"
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Existing Resume Bullets Analyzed */}
      <div className="space-y-4">
        <h5 className="font-serif text-base font-bold text-white">
          Extracted Resume Bullets from {candidateName}
        </h5>

        {optimizations.length === 0 ? (
          <p className="text-xs text-[#6b7280] italic">No bullet points detected in resume history.</p>
        ) : (
          optimizations.map((opt, idx) => (
            <div
              key={idx}
              className="p-5 rounded-xl editorial-card bg-[#111317] border border-[#232730] space-y-4"
            >
              {/* Top Row: Original Bullet + Score */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-3 border-b border-[#1e2128]">
                <div className="space-y-1 flex-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#8c92a0] block">
                    Original Bullet #{idx + 1}
                  </span>
                  <p className="text-xs text-[#dedede] font-sans italic">
                    "{opt.original_bullet}"
                  </p>
                </div>

                <div className="flex items-center gap-3 self-start sm:self-auto">
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold border ${getScoreColor(opt.impact_score)}`}>
                    Score: {opt.impact_score}/100
                  </span>
                </div>
              </div>

              {/* Detected Deficiencies */}
              {opt.detected_deficiencies.length > 0 && (
                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#f87171] block">
                    Detected Weaknesses
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {opt.detected_deficiencies.map((d, dIdx) => (
                      <span
                        key={dIdx}
                        className="px-2 py-0.5 rounded text-[11px] bg-[#281318] text-[#f87171] border border-[#4a1d26] flex items-center gap-1"
                      >
                        <AlertCircle className="w-3 h-3" /> {d}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* High-Impact XYZ Rewrites */}
              <div className="space-y-2 pt-1">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#4ade80] font-semibold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> High-Impact Google XYZ Revisions
                </span>

                <div className="space-y-2">
                  {opt.xyz_rewrites.map((rw, rwIdx) => {
                    const copyKey = `${idx}-${rwIdx}`;
                    const isCopied = copiedIndex === copyKey;

                    return (
                      <div
                        key={rwIdx}
                        className="p-3 rounded-lg editorial-inset text-xs text-[#dedede] flex items-start justify-between gap-3 group hover:border-[#3b4252] transition-colors"
                      >
                        <p className="leading-relaxed font-sans">
                          <span className="font-mono text-[#d97706] font-bold mr-1.5">
                            Option {rwIdx + 1}:
                          </span>
                          {rw}
                        </p>

                        <button
                          onClick={() => handleCopy(rw, copyKey)}
                          className="p-1.5 rounded-md bg-[#181a20] hover:bg-[#252933] text-[#8c92a0] hover:text-white transition-colors flex-shrink-0"
                          title="Copy revision"
                        >
                          {isCopied ? (
                            <Check className="w-3.5 h-3.5 text-[#4ade80]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Live Custom Optimizer Sandbox */}
      <div className="p-6 rounded-xl editorial-card bg-[#111317] border border-[#2d323e] space-y-4">
        <div className="flex items-center gap-2">
          <Wand2 className="w-4 h-4 text-[#d97706]" />
          <h4 className="font-serif text-lg font-bold text-white">
            Live Interactive Bullet Point Sandbox
          </h4>
        </div>
        <p className="text-xs text-[#a0a5b5]">
          Type or paste any resume line to generate instant high-impact Google XYZ revisions tailored to your target role.
        </p>

        <form onSubmit={handleOptimizeCustom} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <input
                type="text"
                required
                value={customBullet}
                onChange={(e) => setCustomBullet(e.target.value)}
                placeholder="e.g. Worked on backend APIs using Python and Docker..."
                className="w-full px-3.5 py-2.5 rounded-lg editorial-inset text-white text-xs outline-none focus:border-[#d97706]"
              />
            </div>
            <div>
              <input
                type="text"
                value={customRole}
                onChange={(e) => setCustomRole(e.target.value)}
                placeholder="Target Role"
                className="w-full px-3.5 py-2.5 rounded-lg editorial-inset text-white text-xs outline-none focus:border-[#d97706]"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={optimizing || !customBullet.trim()}
              className="px-4 py-2 rounded-lg bg-[#d97706] hover:bg-[#b45309] text-white text-xs font-bold transition-all disabled:opacity-50 flex items-center gap-2"
            >
              {optimizing ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Synthesizing XYZ Revisions...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Generate Revisions</span>
                </>
              )}
            </button>
          </div>
        </form>

        {customError && (
          <div className="p-3 rounded-lg bg-[#281318] border border-[#4a1d26] text-xs text-[#f87171]">
            {customError}
          </div>
        )}

        {customResult && (
          <div className="pt-4 border-t border-[#1e2128] space-y-3 animate-fade-in">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-[#8c92a0]">
                Original: <span className="text-white italic">"{customResult.original_bullet}"</span>
              </span>
              <span className={`px-2 py-0.5 rounded text-xs font-mono font-bold border ${getScoreColor(customResult.impact_score)}`}>
                Score: {customResult.impact_score}/100
              </span>
            </div>

            <div className="space-y-2">
              {customResult.xyz_rewrites.map((rw, rwIdx) => {
                const copyKey = `custom-${rwIdx}`;
                const isCopied = copiedIndex === copyKey;
                return (
                  <div
                    key={rwIdx}
                    className="p-3 rounded-lg editorial-inset text-xs text-[#dedede] flex items-start justify-between gap-3"
                  >
                    <p className="leading-relaxed font-sans">
                      <span className="font-mono text-[#d97706] font-bold mr-1.5">
                        XYZ Revision {rwIdx + 1}:
                      </span>
                      {rw}
                    </p>
                    <button
                      onClick={() => handleCopy(rw, copyKey)}
                      className="p-1.5 rounded-md bg-[#181a20] hover:bg-[#252933] text-[#8c92a0] hover:text-white transition-colors flex-shrink-0"
                    >
                      {isCopied ? (
                        <Check className="w-3.5 h-3.5 text-[#4ade80]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
