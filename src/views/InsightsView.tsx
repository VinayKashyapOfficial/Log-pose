import React from 'react';
import { ArrowRight, Star } from 'lucide-react';
import { MILESTONE_EPISODES } from '../data/episodesMeta';
import { MOVIES } from '../data/movies';
import type { NavTab, SagaId, TrackerState } from '../types';
import { addDaysFormatted, formatDays, formatHoursCompact, formatPercent } from '../utils/format';
import { Badge, Button, Card, Progress, Switch } from '../components/core-ui';
import { MovieIconTile, SagaIconTile } from '../components/IconTile';

interface InsightsViewProps {
  state: TrackerState;
  stats: {
    totalWatchedAll: number;
    canonWatched: number;
    mixedWatched: number;
    fillerWatched: number;
    totalCanon: number;
    totalMixed: number;
    totalFiller: number;
    remainingEligible: number;
    watchedTheatricalCount: number;
    totalTheatricalCount: number;
    watchedAllFilmsCount: number;
    totalAllFilmsCount: number;
    movieMinsWatched: number;
    episodeMinsWatched: number;
    totalMinsWatched: number;
    totalMinsRemaining: number;
    avgMovieRating: number | null;
    sagaProgress: { saga: { id: SagaId; name: string; startEp: number; endEp: number }; done: number; total: number; filmsTotal: number; filmsDone: number }[];
    daysToFinish: number;
  };
  onUpdateSettings: (patch: Partial<TrackerState['settings']>) => void;
  onNavigate: (tab: NavTab, opts?: { sagaId?: SagaId }) => void;
  onOpenMovieById: (id: string) => void;
}

export const InsightsView: React.FC<InsightsViewProps> = ({
  state,
  stats,
  onUpdateSettings,
  onNavigate,
  onOpenMovieById,
}) => {
  const totalCanonMix = stats.totalCanon + stats.totalMixed;
  const watchedCanonMix = stats.canonWatched + stats.mixedWatched;

  const topRatedMovies = MOVIES.filter((m) => (state.movieRatings[m.id] || 0) > 0)
    .sort((a, b) => (state.movieRatings[b.id] || 0) - (state.movieRatings[a.id] || 0))
    .slice(0, 5);

  const favEpisodes = Object.keys(state.favoriteEpisodes)
    .map(Number)
    .sort((a, b) => a - b)
    .slice(0, 8);

  return (
    <div className="space-y-8 amp-animate-in">
      <div>
        <p className="type-eyebrow-s" style={{ color: 'var(--text-link)' }}>
          Watch Analytics
        </p>
        <h1 className="mt-1 type-title-l" style={{ color: 'var(--text-primary)' }}>
          Insights & Pace
        </h1>
        <p className="mt-2 type-text-m" style={{ color: 'var(--text-secondary)' }}>
          See where your hours go and plan the road to Elbaph.
        </p>
      </div>

      {/* KPI Summary Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 space-y-1.5">
          <p className="type-eyebrow-s" style={{ color: 'var(--text-muted)' }}>Canon + Mixed</p>
          <p className="type-title-m tabular-nums" style={{ color: 'var(--text-primary)' }}>
            {formatPercent(watchedCanonMix, totalCanonMix)}%
          </p>
          <p className="type-text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
            {watchedCanonMix} / {totalCanonMix} eps
          </p>
        </Card>

        <Card className="p-5 space-y-1.5">
          <p className="type-eyebrow-s" style={{ color: 'var(--text-muted)' }}>Filler Watched</p>
          <p className="type-title-m tabular-nums" style={{ color: 'var(--text-primary)' }}>
            {stats.fillerWatched}
          </p>
          <p className="type-text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
            of {stats.totalFiller} pure filler eps
          </p>
        </Card>

        <Card className="p-5 space-y-1.5">
          <p className="type-eyebrow-s" style={{ color: 'var(--text-muted)' }}>Avg Movie Rating</p>
          <p className="type-title-m tabular-nums" style={{ color: 'var(--text-primary)' }}>
            {stats.avgMovieRating ? stats.avgMovieRating.toFixed(1) : '—'}
          </p>
          <p className="type-text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
            {stats.watchedAllFilmsCount} / {stats.totalAllFilmsCount} films & specials seen
          </p>
        </Card>

        <Card className="p-5 space-y-1.5">
          <p className="type-eyebrow-s" style={{ color: 'var(--text-muted)' }}>Total Logged Time</p>
          <p className="type-title-m tabular-nums" style={{ color: 'var(--text-primary)' }}>
            {formatHoursCompact(stats.totalMinsWatched)}
          </p>
          <p className="type-text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
            {formatDays(stats.totalMinsWatched)} of One Piece
          </p>
        </Card>
      </div>

      {/* Interactive Saga Completion Bar Chart */}
      <Card className="p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="type-title-xs" style={{ color: 'var(--text-primary)' }}>
              Completion by Saga
            </h2>
            <p className="mt-0.5 type-text-s" style={{ color: 'var(--text-muted)' }}>
              Click any row to open that saga in the Episodes view.
            </p>
          </div>
          <div className="flex items-center gap-4 type-text-xs" style={{ color: 'var(--text-muted)' }}>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs" style={{ backgroundColor: 'var(--dot-canon)' }} />
              Watched
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs" style={{ backgroundColor: 'var(--bg-surface)' }} />
              Remaining
            </span>
          </div>
        </div>

        <div className="space-y-3">
          {stats.sagaProgress.map(({ saga, done, total }) => {
            const pct = formatPercent(done, total);
            return (
              <button
                key={saga.id}
                type="button"
                onClick={() => onNavigate('episodes', { sagaId: saga.id })}
                className="w-full text-left flex items-center gap-3 rounded-lg p-2 -mx-2 cursor-pointer transition-colors hover:bg-[var(--bg-hover)]"
              >
                <SagaIconTile id={saga.id} completed={total > 0 && done === total} inProgress={done > 0 && done < total} size="sm" />
                <div className="w-36 sm:w-44 shrink-0">
                  <p className="type-text-s font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                    {saga.name}
                  </p>
                  <p className="type-text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    {done}/{total} eps
                  </p>
                </div>
                <div className="flex-1 min-w-0">
                  <Progress value={done} max={total} size="lg" label={`${saga.name} completion`} />
                </div>
                <span className="w-14 text-right type-text-s font-semibold tabular-nums" style={{ color: done === total && total > 0 ? 'var(--text-link)' : 'var(--text-secondary)' }}>
                  {pct}%
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Breakdown & Pace Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="p-6 space-y-5">
          <h2 className="type-title-xs" style={{ color: 'var(--text-primary)' }}>
            Episode Breakdown
          </h2>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between type-text-s">
                <span className="inline-flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: 'var(--dot-canon)' }} />
                  Canon
                </span>
                <span className="tabular-nums" style={{ color: 'var(--text-muted)' }}>
                  {stats.canonWatched} / {stats.totalCanon}
                </span>
              </div>
              <Progress value={stats.canonWatched} max={stats.totalCanon} size="md" />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between type-text-s">
                <span className="inline-flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: 'var(--dot-mixed)' }} />
                  Mixed Canon / Filler
                </span>
                <span className="tabular-nums" style={{ color: 'var(--text-muted)' }}>
                  {stats.mixedWatched} / {stats.totalMixed}
                </span>
              </div>
              <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-surface)' }}>
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${formatPercent(stats.mixedWatched, stats.totalMixed)}%`,
                    backgroundColor: 'var(--dot-mixed)',
                  }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between type-text-s">
                <span className="inline-flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: 'var(--dot-filler)' }} />
                  Pure Filler & Recaps
                </span>
                <span className="tabular-nums" style={{ color: 'var(--text-muted)' }}>
                  {stats.fillerWatched} / {stats.totalFiller}
                </span>
              </div>
              <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-surface)' }}>
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${formatPercent(stats.fillerWatched, stats.totalFiller)}%`,
                    backgroundColor: 'var(--dot-filler)',
                  }}
                />
              </div>
            </div>

            <div className="pt-3 border-t flex items-center justify-between type-text-xs tabular-nums" style={{ borderColor: 'var(--border-default)', color: 'var(--text-muted)' }}>
              <span>Episode runtime: {formatHoursCompact(stats.episodeMinsWatched)}</span>
              <span>Movie runtime: {formatHoursCompact(stats.movieMinsWatched)}</span>
            </div>
          </div>
        </Card>

        <Card className="p-6 space-y-5">
          <h2 className="type-title-xs" style={{ color: 'var(--text-primary)' }}>
            Tracking Preferences
          </h2>

          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="type-text-s" style={{ color: 'var(--text-primary)' }}>
                  Daily episode pace
                </span>
                <span className="type-text-s font-semibold tabular-nums" style={{ color: 'var(--text-link)' }}>
                  {state.settings.episodesPerDay} eps / day
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={20}
                value={state.settings.episodesPerDay}
                onChange={(e) => onUpdateSettings({ episodesPerDay: Number(e.target.value) })}
                className="amp-slider"
                aria-label="Daily episode pace"
              />
              <p className="type-text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
                {stats.remainingEligible === 0
                  ? 'Caught up through Episode 1,180.'
                  : `${stats.remainingEligible} episodes remaining · ETA ${addDaysFormatted(stats.daysToFinish)} (${Math.ceil(stats.daysToFinish)} days)`}
              </p>
            </div>

            <Switch
              checked={state.settings.skipFiller}
              onChange={(checked) => onUpdateSettings({ skipFiller: checked })}
              label="Skip pure filler in progress totals"
            />
            <Switch
              checked={state.settings.skipIntroOutro}
              onChange={(checked) => onUpdateSettings({ skipIntroOutro: checked })}
              label="Skip intro & recap time (20 min/ep instead of 24)"
            />
            <Switch
              checked={state.settings.includeMoviesInTime}
              onChange={(checked) => onUpdateSettings({ includeMoviesInTime: checked })}
              label="Include movies & specials in total runtime"
            />
          </div>
        </Card>
      </div>

      {/* Favorites Vault */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="type-title-xs" style={{ color: 'var(--text-primary)' }}>
              Top Rated Films
            </h2>
            <Button variant="tertiary" size="small" onClick={() => onNavigate('movies')}>
              Rate more
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
          {topRatedMovies.length === 0 ? (
            <p className="py-4 type-text-s" style={{ color: 'var(--text-muted)' }}>
              Open any movie or special to add a 1–5 star rating and review note.
            </p>
          ) : (
            <div className="divide-y" style={{ borderColor: 'var(--border-default)' }}>
              {topRatedMovies.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onOpenMovieById(m.id)}
                  className="w-full py-2.5 flex items-center gap-3 text-left cursor-pointer hover:opacity-85"
                >
                  <MovieIconTile id={m.id} completed size="sm" />
                  <span className="type-text-s font-medium flex-1 truncate" style={{ color: 'var(--text-primary)' }}>
                    {m.shortTitle}
                  </span>
                  <span className="inline-flex items-center gap-1 type-text-s tabular-nums font-semibold" style={{ color: 'var(--text-link)' }}>
                    <Star className="h-3.5 w-3.5 fill-current" />
                    {state.movieRatings[m.id]}/5
                  </span>
                </button>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="type-title-xs" style={{ color: 'var(--text-primary)' }}>
              Starred Episodes
            </h2>
            <Badge>{Object.keys(state.favoriteEpisodes).length}</Badge>
          </div>
          {favEpisodes.length === 0 ? (
            <p className="py-4 type-text-s" style={{ color: 'var(--text-muted)' }}>
              Switch any arc drawer to List view to star your favorite episodes and save notes.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {favEpisodes.map((ep) => (
                <Badge key={ep} active dotTone="canon">
                  Ep {ep}
                  {MILESTONE_EPISODES[ep] ? ` · ${MILESTONE_EPISODES[ep].slice(0, 26)}${MILESTONE_EPISODES[ep].length > 26 ? '…' : ''}` : ''}
                </Badge>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
