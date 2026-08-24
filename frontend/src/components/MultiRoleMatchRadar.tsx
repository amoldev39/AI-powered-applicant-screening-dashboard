import React from 'react';
import { Target, TrendingUp, DollarSign, CheckCircle2, AlertTriangle, ArrowUpRight } from 'lucide-react';
import { TrackMatchResult, RoleTaxonomy } from '../types';
import { ScoreGauge } from './ScoreGauge';
import { SkillBadge } from './SkillBadge';

interface MultiRoleMatchRadarProps {
  primaryTrack: TrackMatchResult;
  allTracks: TrackMatchResult[];
  taxonomies: RoleTaxonomy[];
  onSelectTrackForBlueprints?: (trackTitle: string) => void;
}

export const MultiRoleMatchRadar: React.FC<MultiRoleMatchRadarProps> = ({
  primaryTrack,
  allTracks,
  taxonomies,
  onSelectTrackForBlueprints,
}) => {
  const sortedTracks = [primaryTrack, ...allTracks.filter(t => t.track_id !== primaryTrack.track_id)];

  const getTaxonomy = (id: string) => taxonomies.find(t => t.id === id);

  return (
    <div className="space-y-6">
      {/* Top Banner: Primary Recommended Track */}
      <div className="p-6 rounded-xl editorial-card bg-gradient-to-br from-[#14181f] via-[#111317] to-[#0c0d10] border border-[#2d323e]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#4ade80] animate-pulse" />
              <span className="text-[11px] font-mono uppercase tracking-widest text-[#4ade80] font-bold">
                Primary Career Alignment
              </span>
            </div>

            <h3 className="font-serif text-2xl font-bold text-white tracking-tight">
              {primaryTrack.track_title}
            </h3>

            <p className="text-xs text-[#a0a5b5] max-w-2xl leading-relaxed">
              {primaryTrack.summary_verdict}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-mono text-[#8c92a0]">
              <span className="flex items-center gap-1">
                <Target className="w-3.5 h-3.5 text-[#d97706]" /> Track: {primaryTrack.category}
              </span>
              {getTaxonomy(primaryTrack.track_id) && (
                <span className="flex items-center gap-1 text-[#dedede]">
                  <DollarSign className="w-3.5 h-3.5 text-[#4ade80]" />
                  {getTaxonomy(primaryTrack.track_id)?.avg_salary_range}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4 bg-[#090a0c] p-4 rounded-xl border border-[#232730] self-start md:self-auto">
            <ScoreGauge score={primaryTrack.match_score} size="lg" />
            <div className="space-y-1 font-mono text-xs text-[#8c92a0]">
              <div>
                Fit Level:{' '}
                <span className="font-bold text-[#4ade80]">
                  {primaryTrack.fit_level.replace('_', ' ')}
                </span>
              </div>
              <div>
                Gap Severity:{' '}
                <span className={primaryTrack.gap_severity === 'LOW' ? 'text-[#4ade80]' : 'text-[#fbbf24]'}>
                  {primaryTrack.gap_severity}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Multi-Track Matrix Grid */}
      <div>
        <div className="flex items-center justify-between mb-3.5">
          <h4 className="font-serif text-lg font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#d97706]" />
            Cross-Track Compatibility Matrix
          </h4>
          <span className="text-[11px] font-mono text-[#6b7280]">
            6 Industry Tech Tracks Benchmarked
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedTracks.map((track) => {
            const tax = getTaxonomy(track.track_id);
            const isPrimary = track.track_id === primaryTrack.track_id;

            return (
              <div
                key={track.track_id}
                className={`p-5 rounded-xl editorial-card flex flex-col justify-between space-y-4 ${
                  isPrimary ? 'border-[#3b4252] bg-[#13161c]' : 'bg-[#101114]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#8c92a0] block">
                        {track.category}
                      </span>
                      <h5 className="font-serif font-bold text-base text-white">
                        {track.track_title}
                      </h5>
                    </div>
                    <ScoreGauge score={track.match_score} size="md" showPercentage />
                  </div>

                  <p className="text-[11px] text-[#9ca3af] leading-relaxed mb-3">
                    {tax?.description || track.summary_verdict}
                  </p>

                  {/* Matched Skills */}
                  <div className="mb-2.5">
                    <span className="text-[10px] font-mono text-[#4ade80] uppercase tracking-wider block mb-1 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Matched Core ({track.matched_skills.length})
                    </span>
                    <div className="flex flex-wrap gap-1 max-h-16 overflow-y-auto">
                      {track.matched_skills.slice(0, 4).map((s, idx) => (
                        <SkillBadge key={idx} skill={s} variant="matched" size="sm" />
                      ))}
                    </div>
                  </div>

                  {/* Missing High Demand Skills */}
                  <div>
                    <span className="text-[10px] font-mono text-[#f87171] uppercase tracking-wider block mb-1 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> High-Demand Gaps ({track.missing_high_demand_skills.length})
                    </span>
                    <div className="flex flex-wrap gap-1 max-h-16 overflow-y-auto">
                      {track.missing_high_demand_skills.length > 0 ? (
                        track.missing_high_demand_skills.slice(0, 3).map((s, idx) => (
                          <SkillBadge key={idx} skill={s} variant="missing" size="sm" />
                        ))
                      ) : (
                        <span className="text-[11px] font-mono text-[#6b7280] italic">No major gaps</span>
                      )}
                    </div>
                  </div>
                </div>

                {tax && (
                  <div className="pt-3 border-t border-[#1e2128] flex items-center justify-between text-[11px] font-mono text-[#6b7280]">
                    <span>Market Demand: {tax.industry_demand_index}/10</span>
                    <span className="text-[#dedede]">{tax.avg_salary_range}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
