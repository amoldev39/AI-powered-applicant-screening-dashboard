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
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs font-medium';

  const variantStyles = {
    matched: 'bg-[#0f2316] text-[#4ade80] border-[#1a4027]',
    missing: 'bg-[#281318] text-[#f87171] border-[#4a1d26]',
    bonus: 'bg-[#251d10] text-[#fbbf24] border-[#4a3617]',
    neutral: 'bg-[#15171b] text-[#9ba1b0] border-[#232730]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border tracking-tight transition-all duration-150 ${sizeClasses} ${variantStyles[variant]}`}
    >
      {variant === 'matched' && <Check className="w-3 h-3 text-[#4ade80]/90" />}
      {variant === 'missing' && <X className="w-3 h-3 text-[#f87171]/90" />}
      {variant === 'bonus' && <Sparkles className="w-3 h-3 text-[#fbbf24]/90" />}
      {variant === 'neutral' && <Tag className="w-3 h-3 text-[#9ba1b0]/80" />}
      <span>{skill}</span>
    </span>
  );
};
