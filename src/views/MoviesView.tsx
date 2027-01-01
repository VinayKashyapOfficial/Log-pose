import React, { useMemo, useState } from 'react';
import { Clock, Eye, EyeOff, Lock, Star } from 'lucide-react';
import { MOVIES, sortMoviesChronologically } from '../data/movies';
import type { MovieDef, TrackerState } from '../types';
import { formatMinutes, formatPercent } from '../utils/format';
import { Badge, Button, Card, Checkbox, Chip, Progress } from '../components/core-ui';
import { MovieIconTile } from '../components/IconTile';

interface MoviesViewProps {
  state: TrackerState;
  spoilerSafeEpCeiling: number;
  revealSpoilers: boolean;
  onToggleRevealSpoilers: () => void;
  onOpenMovie: (movie: MovieDef) => void;
  onToggleMovie: (movie: MovieDef) => void;
}

export const MoviesView: React.FC<MoviesViewProps> = ({
  state,
  spoilerSafeEpCeiling,
  revealSpoilers,
  onToggleRevealSpoilers,
  onOpenMovie,
  onToggleMovie,
}) => {
  const [filter, setFilter] = useState<'all' | 'movie' | 'special'>('all');

  const watchedMoviesCount = MOVIES.filter((m) => m.format === 'movie' && state.watchedMovies[m.id]).length;
  const totalMoviesCount = MOVIES.filter((m) => m.format === 'movie').length;
  const watchedSpecialsCount = MOVIES.filter((m) => m.format === 'special' && state.watchedMovies[m.id]).length;
  const totalSpecialsCount = MOVIES.filter((m) => m.format === 'special').length;

  const sortedList = useMemo(() => {
    const filtered = MOVIES.filter((m) => (filter === 'all' ? true : m.format === filter));
    return sortMoviesChronologically(filtered);
  }, [filter]);

  return (
    <div className="space-y-6 amp-animate-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="type-eyebrow-s" style={{ color: 'var(--op-gold-bright)' }}>
            15 Movies · 9 Specials · 100% Chronological Order
          </p>
          <h1 className="mt-1 font-nautical type-title-l" style={{ color: 'var(--text-primary)' }}>
            Movies & Specials
          </h1>
        </div>
        <Button variant="secondary" size="small" onClick={onToggleRevealSpoilers}>
          {revealSpoilers ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          {revealSpoilers ? 'Spoilers Visible' : 'Spoiler-Free (Locked)'}
        </Button>
      </div>

      {/* Movie & Special Markers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="type-eyebrow-s" style={{ color: 'var(--text-muted)' }}>Theatrical Movies</span>
            <span className="text-sm font-bold tabular-nums" style={{ color: 'var(--op-gold-bright)' }}>
              {formatPercent(watchedMoviesCount, totalMoviesCount)}%
            </span>
          </div>
          <p className="font-nautical type-title-s tabular-nums" style={{ color: 'var(--text-primary)' }}>
            {watchedMoviesCount} <span className="font-gellix type-text-m" style={{ color: 'var(--text-muted)' }}>/ {totalMoviesCount}</span>
          </p>
          <Progress value={watchedMoviesCount} max={totalMoviesCount} />
        </Card>

        <Card className="p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="type-eyebrow-s" style={{ color: 'var(--text-muted)' }}>TV Specials</span>
            <span className="text-sm font-bold tabular-nums" style={{ color: 'var(--op-gold-bright)' }}>
              {formatPercent(watchedSpecialsCount, totalSpecialsCount)}%
            </span>
          </div>
          <p className="font-nautical type-title-s tabular-nums" style={{ color: 'var(--text-primary)' }}>
            {watchedSpecialsCount} <span className="font-gellix type-text-m" style={{ color: 'var(--text-muted)' }}>/ {totalSpecialsCount}</span>
          </p>
          <Progress value={watchedSpecialsCount} max={totalSpecialsCount} />
        </Card>
      </div>

      <div className="flex flex-wrap gap-2">
        <Chip selected={filter === 'all'} count={MOVIES.length} onClick={() => setFilter('all')}>All</Chip>
        <Chip dotTone="movie" selected={filter === 'movie'} count={totalMoviesCount} onClick={() => setFilter('movie')}>Movies</Chip>
        <Chip dotTone="special" selected={filter === 'special'} count={totalSpecialsCount} onClick={() => setFilter('special')}>Specials</Chip>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {sortedList.map((movie) => {
          const watched = Boolean(state.watchedMovies[movie.id]);
          const unlocked = revealSpoilers || movie.watchAfterEp <= spoilerSafeEpCeiling;
          const rating = state.movieRatings[movie.id] || 0;

          return (
            <Card
              key={movie.id}
              interactive={unlocked}
              onClick={() => { if (unlocked) onOpenMovie(movie); }}
              className={`p-5 flex flex-col justify-between gap-4 ${unlocked ? '' : 'opacity-75'}`}
              style={{ borderColor: watched ? 'var(--op-gold)' : 'var(--border-default)' }}
            >
              <div className="flex items-start gap-3.5">
                {unlocked ? (
                  <MovieIconTile id={movie.id} completed={watched} size="lg" />
                ) : (
                  <div
                    className="flex h-14 w-14 items-center justify-center rounded-xl border shrink-0"
                    style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-default)', color: 'var(--text-muted)' }}
                  >
                    <Lock className="h-5 w-5" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="type-eyebrow-s tabular-nums" style={{ color: 'var(--op-gold-bright)' }}>
                    {movie.format === 'movie' ? `Movie #${movie.number}` : 'TV Special'} · Watch after Ep {movie.watchAfterEp}
                  </p>
                  <h3 className="mt-1 font-nautical text-base font-bold line-clamp-2" style={{ color: 'var(--text-primary)' }}>
                    {unlocked ? movie.shortTitle : 'Spoiler-Locked Film'}
                  </h3>
                </div>
                <Checkbox
                  checked={watched}
                  disabled={!unlocked}
                  onChange={() => onToggleMovie(movie)}
                  ariaLabel={`Toggle ${movie.format} ${movie.number}`}
                />
              </div>

              <p className="type-text-s line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                {unlocked
                  ? movie.summary
                  : `Unlocks at Episode ${movie.watchAfterEp} so future titles and plots stay 100% spoiler-free.`}
              </p>

              <div className="flex items-center justify-between pt-3 border-t text-xs tabular-nums" style={{ borderColor: 'var(--border-default)', color: 'var(--text-muted)' }}>
                <Badge dotTone={movie.continuity === 'tie-in' ? 'canon' : movie.continuity === 'recap' ? 'mixed' : 'filler'}>
                  {movie.continuity}
                </Badge>
                <div className="flex items-center gap-3">
                  {unlocked && (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatMinutes(movie.runtimeMin)}
                    </span>
                  )}
                  {rating > 0 && (
                    <span className="inline-flex items-center gap-0.5 font-semibold" style={{ color: 'var(--op-gold-bright)' }}>
                      <Star className="h-3 w-3 fill-current" />
                      {rating}/5
                    </span>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
