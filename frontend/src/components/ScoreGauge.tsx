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
  
  let colorClass = 'text-[#f87171] stroke-[#f87171]';
  let badgeClass = 'bg-[#281318] text-[#f87171] border-[#4a1d26]';
  
  if (score >= 8.0) {
    colorClass = 'text-[#4ade80] stroke-[#4ade80]';
    badgeClass = 'bg-[#0f2316] text-[#4ade80] border-[#1a4027]';
  } else if (score >= 6.0) {
    colorClass = 'text-[#fbbf24] stroke-[#fbbf24]';
    badgeClass = 'bg-[#251d10] text-[#fbbf24] border-[#4a3617]';
  }

  if (size === 'sm') {
    return (
      <div className={`inline-flex items-center justify-center font-mono font-medium px-2 py-0.5 rounded text-xs border ${badgeClass}`}>
        {score.toFixed(1)}<span className="text-[10px] opacity-70">/10</span>
      </div>
    );
  }

  if (size === 'md') {
    return (
      <div className="flex items-center gap-2.5">
        <div className="w-10 h-10 relative flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
            <path
              className="text-[#1a1c22] stroke-current"
              strokeWidth="3.2"
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
            <path
              className={`${colorClass} transition-all duration-700 ease-out`}
              strokeDasharray={`${percentage}, 100`}
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
          </svg>
          <span className="absolute font-mono font-bold text-xs text-white">
            {score.toFixed(1)}
          </span>
        </div>
        {showPercentage && (
          <span className="font-mono text-[11px] text-[#8c92a0]">
            {percentage}%
          </span>
        )}
      </div>
    );
  }

  // Large circle for audit modal
  return (
    <div className="w-20 h-20 relative flex items-center justify-center">
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
        <path
          className="text-[#1a1c22] stroke-current"
          strokeWidth="3"
          fill="none"
          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
        />
        <path
          className={`${colorClass} transition-all duration-700 ease-out`}
          strokeDasharray={`${percentage}, 100`}
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="font-mono text-xl font-extrabold text-white">{score.toFixed(1)}</span>
        <span className="font-mono text-[9px] text-[#8c92a0] uppercase tracking-wider">{percentage}% FIT</span>
      </div>
    </div>
  );
};
