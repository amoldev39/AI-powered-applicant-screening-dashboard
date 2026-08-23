import React from 'react';
import { Check, X, Sparkles, Tag } from 'lucide-react';

interface SkillBadgeProps {
  skill: string;
  variant?: 'matched' | 'missing' | 'bonus' | 'neutral';
  size?: 'sm' | 'md';
}

export const SkillBadge: React.FC<SkillBadgeProps> = ({
  skill,
  variant = 'neutral',
  size = 'md',
}) => {
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs font-medium';

  const variantStyles = {
    matched: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20',
    missing: 'bg-rose-500/10 text-rose-400 border-rose-500/30 hover:bg-rose-500/20',
    bonus: 'bg-sky-500/10 text-sky-400 border-sky-500/30 hover:bg-sky-500/20',
    neutral: 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700/50',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border transition-colors ${sizeClasses} ${variantStyles[variant]}`}
    >
      {variant === 'matched' && <Check className="w-3 h-3 text-emerald-400" />}
      {variant === 'missing' && <X className="w-3 h-3 text-rose-400" />}
      {variant === 'bonus' && <Sparkles className="w-3 h-3 text-sky-400" />}
      {variant === 'neutral' && <Tag className="w-3 h-3 text-slate-400" />}
      <span>{skill}</span>
    </span>
  );
};
