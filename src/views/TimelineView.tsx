import React, { useMemo, useState } from 'react';
import { Check, Clock, Eye, EyeOff, Lock } from 'lucide-react';
import { getArcArt } from '../data/arcArtwork';
import { ARCS } from '../data/arcs';
import { FILLER_EPISODES } from '../data/episodesMeta';
import { MOVIES, sortMoviesChronologically } from '../data/movies';
import type { ArcDef, MovieDef, TrackerState } from '../types';
import { formatMinutes, formatPercent } from '../utils/format';
import { Badge, Button, Card, Checkbox, Progress } from '../components/core-ui';
import { MovieIconTile } from '../components/IconTile';

interface TimelineViewProps {
  state: TrackerState;
  spoilerSafeEpCeiling: number;
  revealSpoilers: boolean;
  onToggleRevealSpoilers: () => void;
  onOpenArc: (arc: ArcDef) => void;
  onOpenMovie: (movie: MovieDef) => void;
  onToggleArc: (arc: ArcDef) => void;
  onToggleMovie: (movie: MovieDef) => void;
}

type Entry =
  | { kind: 'arc'; sortEp: number; sub: number; arc: ArcDef; done: number; total: number }
  | { kind: 'movie'; sortEp: number; sub: number; movie: MovieDef; watched: boolean };

export const TimelineView: React.FC<TimelineViewProps> = ({
  state,
  spoilerSafeEpCeiling,
  revealSpoilers,
  onToggleRevealSpoilers,
  onOpenArc,
  onOpenMovie,
  onToggleArc,
  onToggleMovie,
}) => {
  const [hideFiller, setHideFiller] = useState(false);

  const entries = useMemo<Entry[]>(() => {
    const items: Entry[] = [];
    for (const arc of ARCS) {
      if (hideFiller && arc.category === 'filler') continue;
      const skip = state.settings.skipFiller && arc.category !== 'filler';
      let done = 0;
      let total = 0;
      for (let ep = arc.startEp; ep <= arc.endEp; ep += 1) {
        if (skip && FILLER_EPISODES.has(ep)) continue;
        total += 1;
        if (state.watchedEpisodes[ep]) done += 1;
      }
      items.push({ kind: 'arc', sortEp: arc.startEp, sub: 0, arc, done, total });
    }
    const sortedMovies = sortMoviesChronologically(MOVIES);
    sortedMovies.forEach((movie, idx) => {
      items.push({
        kind: 'movie',
        sortEp: movie.watchAfterEp + 0.5,
        sub: idx + 1,
        movie,
        watched: Boolean(state.watchedMovies[movie.id]),
      });
    });
    return items.sort((a, b) => a.sortEp - b.sortEp || a.sub - b.sub);
  }, [state.watchedEpisodes, state.watchedMovies, state.settings.skipFiller, hideFiller]);

  return (
    <div className="space-y-6 amp-animate-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="type-eyebrow-s" style={{ color: 'var(--op-gold-bright)' }}>
            Verified Chronological Sequence · Zero Spoilers
          </p>
          <h1 className="mt-1 font-nautical type-title-l" style={{ color: 'var(--text-primary)' }}>
            Watch Order
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="small" onClick={() => setHideFiller((v) => !v)}>
            {hideFiller ? 'Showing Canon Only' : 'Hide Filler Arcs'}
          </Button>
          <Button variant="secondary" size="small" onClick={onToggleRevealSpoilers}>
            {revealSpoilers ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {revealSpoilers ? 'Spoilers Visible' : 'Spoiler-Free'}
          </Button>
        </div>
      </div>

      <div className="relative pl-7 sm:pl-10 space-y-3">
        <div className="absolute left-3 sm:left-4 top-3 bottom-3 w-px" style={{ backgroundColor: 'var(--divider)' }} />

        {entries.map((entry) => {
          if (entry.kind === 'arc') {
            const { arc, done, total } = entry;
            const unlocked = revealSpoilers || arc.startEp <= spoilerSafeEpCeiling;
            const completed = total > 0 && done === total;
            const inProgress = done > 0 && !completed;
            const pct = formatPercent(done, total);

            return (
              <div key={`arc-${arc.id}`} className="relative">
                <span
                  style={{
                    backgroundColor: completed ? 'var(--op-gold)' : inProgress ? 'var(--op-crimson)' : 'var(--bg-surface)',
                    borderColor: completed || inProgress ? 'var(--op-gold)' : 'var(--border-default)',
                  }}
                  className="absolute -left-[22px] sm:-left-[30px] top-6 h-3.5 w-3.5 rounded-full border-2 flex items-center justify-center"
                >
                  {completed && <Check className="h-2 w-2" style={{ color: 'var(--op-ink)' }} strokeWidth={3.5} />}
                </span>

                <Card
                  interactive={unlocked}
                  onClick={() => { if (unlocked) onOpenArc(arc); }}
                  className={`p-3.5 flex flex-col sm:flex-row sm:items-center gap-4 ${unlocked ? '' : 'opacity-70'}`}
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <div className="relative h-12 w-16 overflow-hidden rounded-lg border shrink-0" style={{ borderColor: 'var(--border-default)' }}>
                      <img src={getArcArt(arc.id, unlocked)} alt="" className="h-full w-full object-cover" />
                      {!unlocked && (
                        <div className="absolute inset-0 flex items-center justify-center" style={{ background: 'rgba(7,12,20,0.6)' }}>
                          <Lock className="h-3.5 w-3.5" style={{ color: 'var(--op-gold-bright)' }} />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-nautical text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                          {unlocked ? arc.name : `Uncharted Arc #${arc.order}`}
                        </span>
                        <Badge dotTone={arc.category}>{arc.category}</Badge>
                      </div>
                      <p className="mt-0.5 text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
                        Episodes {arc.startEp}–{arc.endEp} ({total} eps)
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 sm:w-48 shrink-0">
                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between text-[11px] tabular-nums" style={{ color: 'var(--text-muted)' }}>
                        <span>{done}/{total}</span>
                        <span>{pct}%</span>
                      </div>
                      <Progress value={done} max={total} size="sm" />
                    </div>
                    <Checkbox checked={completed} indeterminate={inProgress} disabled={!unlocked} onChange={() => onToggleArc(arc)} ariaLabel={`Toggle Arc ${arc.order}`} />
                  </div>
                </Card>
              </div>
            );
          }

          const { movie, watched } = entry;
          const unlocked = revealSpoilers || movie.watchAfterEp <= spoilerSafeEpCeiling;
          return (
            <div key={`movie-${movie.id}`} className="relative">
              <span
                style={{
                  backgroundColor: watched ? 'var(--op-gold)' : 'var(--bg-elevated)',
                  borderColor: watched ? 'var(--op-gold)' : 'var(--dot-movie)',
                }}
                className="absolute -left-[22px] sm:-left-[30px] top-5 h-3.5 w-3.5 rotate-45 rounded-[2px] border-2"
              />
              <div className="sm:pl-6">
                <Card
                  interactive={unlocked}
                  subtle
                  onClick={() => { if (unlocked) onOpenMovie(movie); }}
                  className={`p-3 flex items-center gap-3.5 ${unlocked ? '' : 'opacity-70'}`}
                >
                  {unlocked ? (
                    <MovieIconTile id={movie.id} completed={watched} size="sm" />
                  ) : (
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border shrink-0" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-default)' }}>
                      <Lock className="h-3.5 w-3.5" style={{ color: 'var(--text-muted)' }} />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                      <span style={{ color: 'var(--op-gold-bright)' }}>
                        {movie.format === 'movie' ? `Movie #${movie.number}` : 'Special'}
                      </span>{' '}
                      · {unlocked ? movie.shortTitle : 'Spoiler-Locked Film'}
                    </p>
                    <p className="mt-0.5 flex items-center gap-2 text-[11px] tabular-nums" style={{ color: 'var(--text-muted)' }}>
                      <span>Watch after Ep {movie.watchAfterEp}</span>
                      {unlocked && (
                        <>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatMinutes(movie.runtimeMin)}
                          </span>
                        </>
                      )}
                    </p>
                  </div>
                  <Checkbox checked={watched} disabled={!unlocked} onChange={() => onToggleMovie(movie)} ariaLabel={`Toggle ${movie.format} ${movie.number}`} size="sm" />
                </Card>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
