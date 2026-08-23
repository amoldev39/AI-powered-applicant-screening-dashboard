import React from 'react';

interface ScoreGaugeProps {
  score: number; // 1 to 10
  size?: 'sm' | 'md' | 'lg';
  showPercentage?: boolean;
}

export const ScoreGauge: React.FC<ScoreGaugeProps> = ({
  score,
  size = 'md',
  showPercentage = false,
}) => {
  const percentage = Math.round(score * 10);
  
  // Color determination
  let colorClass = 'text-rose-500 stroke-rose-500';
  let bgClass = 'bg-rose-500/10 text-rose-400 border-rose-500/20';
  if (score >= 8.0) {
    colorClass = 'text-emerald-500 stroke-emerald-500';
    bgClass = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
  } else if (score >= 6.0) {
    colorClass = 'text-amber-500 stroke-amber-500';
    bgClass = 'bg-amber-500/10 text-amber-400 border-amber-500/20';
  }

  if (size === 'sm') {
    return (
      <div className={`inline-flex items-center justify-center font-bold px-2 py-0.5 rounded text-xs border ${bgClass}`}>
        {score.toFixed(1)}/10
      </div>
    );
  }

  if (size === 'md') {
    return (
      <div className="flex items-center gap-2">
        <div className="w-12 h-12 relative flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
            <path
              className="text-slate-800 stroke-current"
              strokeWidth="3.5"
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
            <path
              className={`${colorClass} transition-all duration-1000 ease-out`}
              strokeDasharray={`${percentage}, 100`}
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
          </svg>
          <span className="absolute font-bold text-xs text-white">
            {score.toFixed(1)}
          </span>
        </div>
        {showPercentage && (
          <span className="text-xs text-slate-400">
            {percentage}%
          </span>
        )}
      </div>
    );
  }

  // Large circle
  return (
    <div className="w-24 h-24 relative flex items-center justify-center">
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
        <path
          className="text-slate-800 stroke-current"
          strokeWidth="3"
          fill="none"
          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
        />
        <path
          className={`${colorClass} transition-all duration-1000 ease-out`}
          strokeDasharray={`${percentage}, 100`}
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-2xl font-black text-white">{score.toFixed(1)}</span>
        <span className="text-[10px] text-slate-400 font-medium">{percentage}% FIT</span>
      </div>
    </div>
  );
};
