import React, { useState } from 'react';
import { ArrowRight, Check, Clapperboard, Compass, Lock, Sparkles } from 'lucide-react';
import { getArcArt } from '../data/arcArtwork';
import { ARCS } from '../data/arcs';
import { MILESTONE_EPISODES } from '../data/episodesMeta';
import { MOVIES, sortMoviesChronologically } from '../data/movies';
import type { ArcDef, MovieDef, NavTab, TrackerState } from '../types';
import { formatPercent } from '../utils/format';
import { Badge, Button, Card, Checkbox, Progress } from '../components/core-ui';
import { ArcIconTile, MovieIconTile } from '../components/IconTile';

interface OverviewViewProps {
  state: TrackerState;
  stats: {
    watchedEligible: number;
    totalEligible: number;
    nextUnwatchedEp: number | null;
    nextArc: ArcDef | null;
    highestWatchedEp: number;
    spoilerSafeEpCeiling: number;
    epTitleCeiling: number;
    revealSpoilers: boolean;
    watchedTheatricalCount: number;
    totalTheatricalCount: number;
    completedArcs: number;
    totalCanonArcs: number;
    arcProgress: Array<{ arc: ArcDef; done: number; total: number; completed: boolean }>;
  };
  onMarkNextEpisode: () => void;
  onOpenArc: (arc: ArcDef) => void;
  onOpenMovie: (movie: MovieDef) => void;
  onToggleMovie: (movie: MovieDef) => void;
  onNavigate: (tab: NavTab) => void;
  onOpenJumpDialog: () => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  state,
  stats,
  onMarkNextEpisode,
  onOpenArc,
  onOpenMovie,
  onToggleMovie,
  onNavigate,
  onOpenJumpDialog,
}) => {
  const [pulseKey, setPulseKey] = useState(0);
  const currentArc = stats.nextArc ?? ARCS[0];
  const heroArt = getArcArt(currentArc.id, true);
  const overallPct = formatPercent(stats.watchedEligible, stats.totalEligible);
  const moviePct = formatPercent(stats.watchedTheatricalCount, stats.totalTheatricalCount);
  const arcPct = formatPercent(stats.completedArcs, stats.totalCanonArcs);
  const nextEpTitle =
    stats.nextUnwatchedEp && stats.nextUnwatchedEp <= stats.epTitleCeiling
      ? MILESTONE_EPISODES[stats.nextUnwatchedEp]
      : null;

  const currentArcProg = stats.arcProgress.find((a) => a.arc.id === currentArc.id) ?? {
    arc: currentArc,
    done: 0,
    total: currentArc.endEp - currentArc.startEp + 1,
    completed: false,
  };
  const currentArcPct = formatPercent(currentArcProg.done, currentArcProg.total);

  // Zero-spoiler Arc Log: completed arcs + current arc + at most 1 sealed "Uncharted Island" card
  const visibleArcCards = stats.revealSpoilers
    ? stats.arcProgress
    : stats.arcProgress.filter((a) => a.arc.startEp <= stats.spoilerSafeEpCeiling);
  const nextLockedArc = !stats.revealSpoilers
    ? ARCS.find((a) => a.startEp > stats.spoilerSafeEpCeiling) ?? null
    : null;

  // Zero-spoiler Movies: ONLY movies safe up to current arc endEp
  const safeMovies = sortMoviesChronologically(
    MOVIES.filter(
      (m) =>
        m.format === 'movie' &&
        (stats.revealSpoilers || m.watchAfterEp <= stats.spoilerSafeEpCeiling)
    )
  ).slice(-4);

  const handleMarkNext = () => {
    setPulseKey((k) => k + 1);
    onMarkNextEpisode();
  };

  return (
    <div className="space-y-8">
      {/* === FULL-BLEED ANIMATED HERO BACKED BY YOUR CURRENT ARC'S ARTWORK === */}
      <section
        className="lp-stagger lp-stagger-1 relative overflow-hidden rounded-3xl border min-h-[348px] flex flex-col justify-end p-6 sm:p-10 lp-glass"
        style={{
          borderColor: 'var(--op-border-gold)',
          boxShadow: 'var(--shadow-md)',
        }}
      >
        <img
          src={heroArt}
          alt={currentArc.name}
          className="absolute inset-0 h-full w-full object-cover object-center lp-hero-kenburns"
        />
        {/* Crisp cinematic ocean gradient scrim so typography glows cleanly */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, rgba(4, 10, 22, 0.92) 0%, rgba(5, 14, 29, 0.72) 52%, rgba(4, 10, 22, 0.24) 100%), linear-gradient(to top, rgba(4, 10, 22, 0.94) 0%, transparent 58%)',
          }}
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-xl space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold backdrop-blur-md"
                style={{
                  backgroundColor: 'rgba(244, 200, 97, 0.16)',
                  borderColor: 'rgba(247, 209, 112, 0.45)',
                  color: 'var(--op-gold-bright)',
                }}
              >
                <span
                  className="h-2 w-2 rounded-full lp-pulse-dot"
                  style={{ backgroundColor: 'var(--op-gold-bright)' }}
                />
                Current Arc · Eps {currentArc.startEp}–{currentArc.endEp}
              </span>
              <span className="text-xs font-semibold tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                {currentArcProg.done}/{currentArcProg.total} watched
              </span>
            </div>

            <h1 className="font-nautical type-title-xl drop-shadow-sm" style={{ color: 'var(--amp-white)' }}>
              {currentArc.name}
            </h1>

            <p className="type-text-l" style={{ color: 'var(--text-secondary)' }}>
              {currentArc.summary}
            </p>

            {nextEpTitle && stats.nextUnwatchedEp !== null && (
              <p className="text-sm italic" style={{ color: 'var(--op-gold-bright)' }}>
                Next · Ep {stats.nextUnwatchedEp}: “{nextEpTitle}”
              </p>
            )}

            <div className="pt-2 flex flex-wrap items-center gap-3">
              {stats.nextUnwatchedEp !== null ? (
                <Button variant="primary" onClick={handleMarkNext} className="h-10 px-5 font-bold">
                  <Check className="h-4 w-4" />
                  Mark Ep {stats.nextUnwatchedEp} Watched
                </Button>
              ) : (
                <Button variant="primary" onClick={() => onNavigate('episodes')} className="h-10 px-5 font-bold">
                  <Sparkles className="h-4 w-4" />
                  Caught Up!
                </Button>
              )}
              <Button variant="secondary" onClick={onOpenJumpDialog} className="h-10 px-4">
                <Compass className="h-4 w-4" />
                Jump to Episode
              </Button>
            </div>
          </div>

          {/* Interactive Glass Arc Marker Card */}
          <button
            type="button"
            onClick={() => onOpenArc(currentArc)}
            className="group op-hud-panel lp-card-lift rounded-2xl p-5 w-full lg:w-[292px] shrink-0 text-left cursor-pointer"
          >
            <div className="flex items-center gap-3.5">
              <div className="transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                <ArcIconTile id={currentArc.id} inProgress size="lg" />
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className="text-[10px] font-bold uppercase tracking-[0.16em]"
                  style={{ color: 'var(--op-gold-bright)' }}
                >
                  Arc Marker
                </p>
                <p
                  key={pulseKey}
                  className={`font-nautical text-2xl font-bold tabular-nums ${pulseKey > 0 ? 'lp-pop' : ''}`}
                  style={{ color: 'var(--amp-white)' }}
                >
                  {currentArcPct}%
                </p>
                <p className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
                  {currentArcProg.done} / {currentArcProg.total} episodes
                </p>
              </div>
            </div>
            <Progress value={currentArcProg.done} max={currentArcProg.total} className="mt-4" />
            <p
              className="mt-2.5 flex items-center justify-between text-xs font-semibold"
              style={{ color: 'var(--text-secondary)' }}
            >
              <span>Open arc checklist</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                style={{ color: 'var(--op-gold-bright)' }}
              />
            </p>
          </button>
        </div>
      </section>

      {/* === INTERACTIVE 3 MARKERS ROW (Episodes · Arcs · Movies) === */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card
          interactive
          onClick={() => onNavigate('episodes')}
          className="group lp-stagger lp-stagger-2 p-5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="type-eyebrow-s" style={{ color: 'var(--text-muted)' }}>Episodes Marker</span>
            <Badge dotTone="canon">{overallPct}%</Badge>
          </div>
          <p
            key={`ep-${pulseKey}`}
            className={`font-nautical type-title-m tabular-nums flex items-baseline justify-between ${pulseKey > 0 ? 'lp-pop' : ''}`}
            style={{ color: 'var(--text-primary)' }}
          >
            <span>
              {stats.watchedEligible}
              <span className="ml-1.5 font-gellix type-text-m" style={{ color: 'var(--text-muted)' }}>
                / {stats.totalEligible}
              </span>
            </span>
            <ArrowRight
              className="h-4 w-4 opacity-0 -translate-x-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0"
              style={{ color: 'var(--op-gold-bright)' }}
            />
          </p>
          <Progress value={stats.watchedEligible} max={stats.totalEligible} />
        </Card>

        <Card
          interactive
          onClick={() => onNavigate('episodes')}
          className="group lp-stagger lp-stagger-3 p-5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="type-eyebrow-s" style={{ color: 'var(--text-muted)' }}>Arcs Marker</span>
            <Badge dotTone="mixed">{arcPct}%</Badge>
          </div>
          <p className="font-nautical type-title-m tabular-nums flex items-baseline justify-between" style={{ color: 'var(--text-primary)' }}>
            <span>
              {stats.completedArcs}
              <span className="ml-1.5 font-gellix type-text-m" style={{ color: 'var(--text-muted)' }}>
                / {stats.totalCanonArcs}
              </span>
            </span>
            <ArrowRight
              className="h-4 w-4 opacity-0 -translate-x-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0"
              style={{ color: 'var(--op-gold-bright)' }}
            />
          </p>
          <Progress value={stats.completedArcs} max={stats.totalCanonArcs} />
        </Card>

        <Card
          interactive
          onClick={() => onNavigate('movies')}
          className="group lp-stagger lp-stagger-4 p-5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="type-eyebrow-s" style={{ color: 'var(--text-muted)' }}>Movies Marker</span>
            <Badge dotTone="movie">{moviePct}%</Badge>
          </div>
          <p className="font-nautical type-title-m tabular-nums flex items-baseline justify-between" style={{ color: 'var(--text-primary)' }}>
            <span>
              {stats.watchedTheatricalCount}
              <span className="ml-1.5 font-gellix type-text-m" style={{ color: 'var(--text-muted)' }}>
                / {stats.totalTheatricalCount}
              </span>
            </span>
            <ArrowRight
              className="h-4 w-4 opacity-0 -translate-x-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0"
              style={{ color: 'var(--op-gold-bright)' }}
            />
          </p>
          <Progress value={stats.watchedTheatricalCount} max={stats.totalTheatricalCount} />
        </Card>
      </section>

      {/* === YOUR CHARTED ISLANDS (Spoiler-Safe Unique Arc Artwork Cards) === */}
      <section className="lp-stagger lp-stagger-5 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-nautical type-title-xs" style={{ color: 'var(--text-primary)' }}>
              Your Charted Islands
            </h2>
            <p className="mt-0.5 type-text-xs" style={{ color: 'var(--text-muted)' }}>
              {stats.revealSpoilers
                ? 'Showing all arcs (spoilers unlocked).'
                : 'Spoiler-free log — only arcs you have reached appear here.'}
            </p>
          </div>
          <Button variant="tertiary" size="small" onClick={() => onNavigate('episodes')} className="group">
            All Arcs &amp; Episodes
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {visibleArcCards.slice(-7).map(({ arc, done, total, completed }) => {
            const pct = formatPercent(done, total);
            const art = getArcArt(arc.id, true);
            const isActive = arc.id === currentArc.id;
            return (
              <Card
                key={arc.id}
                interactive
                onClick={() => onOpenArc(arc)}
                className="group overflow-hidden flex flex-col"
                style={{
                  borderColor: isActive ? 'var(--op-gold)' : 'var(--border-default)',
                  boxShadow: isActive ? 'var(--shadow-glow-gold)' : 'var(--shadow-xs)',
                }}
              >
                <div className="relative h-32 w-full overflow-hidden">
                  <img
                    src={art}
                    alt={arc.name}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                  />
                  <div
                    className="absolute inset-0 transition-opacity duration-300 group-hover:opacity-90"
                    style={{ background: 'linear-gradient(to top, rgba(4, 10, 22, 0.92), transparent 60%)' }}
                  />
                  <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="font-nautical text-sm font-bold truncate" style={{ color: 'var(--amp-white)' }}>
                      {arc.shortName}
                    </span>
                    <span
                      className="rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums shrink-0 shadow-sm"
                      style={{
                        backgroundColor: completed
                          ? 'var(--op-gold)'
                          : isActive
                            ? 'var(--op-crimson)'
                            : 'rgba(4, 10, 22, 0.8)',
                        color: completed ? 'var(--op-ink)' : 'var(--amp-white)',
                      }}
                    >
                      {pct}%
                    </span>
                  </div>
                </div>
                <div className="p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    <span>Eps {arc.startEp}–{arc.endEp}</span>
                    <span>{done}/{total}</span>
                  </div>
                  <Progress value={done} max={total} size="sm" />
                </div>
              </Card>
            );
          })}

          {/* Single atmospheric sealed teaser card — ZERO SPOILERS */}
          {nextLockedArc && (
            <Card className="group overflow-hidden flex flex-col opacity-90 lp-card-lift">
              <div className="relative h-32 w-full overflow-hidden">
                <img
                  src={getArcArt(nextLockedArc.id, false)}
                  alt="Uncharted Island"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 backdrop-blur-[2px]"
                  style={{ background: 'rgba(4, 10, 22, 0.56)' }}
                >
                  <Lock
                    className="h-5 w-5 transition-transform duration-300 group-hover:scale-110"
                    style={{ color: 'var(--op-gold-bright)' }}
                  />
                  <span className="font-nautical text-xs font-bold tracking-wider" style={{ color: 'var(--text-primary)' }}>
                    Uncharted Island
                  </span>
                </div>
              </div>
              <div className="p-3.5">
                <p className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
                  Spoiler-locked · Unlocks at Ep {nextLockedArc.startEp}
                </p>
              </div>
            </Card>
          )}
        </div>
      </section>

      {/* === SPOILER-SAFE MOVIES IN YOUR WATCH WINDOW === */}
      <section className="lp-stagger lp-stagger-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-nautical type-title-xs" style={{ color: 'var(--text-primary)' }}>
              Movies Up To Your Current Arc
            </h2>
            <p className="mt-0.5 type-text-xs" style={{ color: 'var(--text-muted)' }}>
              100% chronological order — later films stay hidden until you reach them.
            </p>
          </div>
          <Button variant="tertiary" size="small" onClick={() => onNavigate('movies')} className="group">
            All Movies
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Button>
        </div>

        {safeMovies.length === 0 ? (
          <Card subtle className="p-6 text-center">
            <p className="type-text-s" style={{ color: 'var(--text-muted)' }}>
              No movies unlock yet — Movie #1 appears after Episode 18.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {safeMovies.map((movie) => {
              const watched = Boolean(state.watchedMovies[movie.id]);
              return (
                <Card
                  key={movie.id}
                  interactive
                  onClick={() => onOpenMovie(movie)}
                  className="group p-4 flex items-center gap-3.5"
                >
                  <div className="transition-transform duration-300 group-hover:scale-110">
                    <MovieIconTile id={movie.id} completed={watched} size="md" />
                  </div>
                  <div className="min-w-0 flex-1 text-left">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold" style={{ color: 'var(--op-gold-bright)' }}>
                        Movie #{movie.number}
                      </span>
                      <span className="type-text-s font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                        {movie.shortTitle}
                      </span>
                    </div>
                    <p className="mt-0.5 flex items-center gap-1.5 type-text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
                      <Clapperboard className="h-3 w-3" />
                      {movie.watchNote} · {movie.runtimeMin}m
                    </p>
                  </div>
                  <Checkbox
                    checked={watched}
                    onChange={() => onToggleMovie(movie)}
                    ariaLabel={`Mark ${movie.title} watched`}
                  />
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
