import React, { useMemo, useState } from 'react';
import {
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  FastForward,
  Grid,
  List,
  MessageSquare,
  RotateCcw,
  Star,
} from 'lucide-react';
import { ARCS } from '../data/arcs';
import { getEpisodeKind, getEpisodeList, MILESTONE_EPISODES } from '../data/episodesMeta';
import { getArcArt } from '../data/arcArtwork';
import { MOVIES } from '../data/movies';
import { SAGAS } from '../data/sagas';
import type { ArcDef, MovieDef, TrackerState } from '../types';
import { formatPercent } from '../utils/format';
import {
  Badge,
  Button,
  Card,
  Checkbox,
  Drawer,
  Progress,
  Separator,
  Tabs,
} from './core-ui';
import { ArcIconTile, MovieIconTile } from './IconTile';

interface ArcDrawerProps {
  arc: ArcDef | null;
  onClose: () => void;
  onSelectArc: (arc: ArcDef) => void;
  onOpenMovie: (movie: MovieDef) => void;
  state: TrackerState;
  onToggleEpisode: (ep: number) => void;
  onSetRange: (start: number, end: number, watched: boolean, opts?: { skipFiller?: boolean; label?: string }) => void;
  onToggleArc: (arc: ArcDef, forceWatched?: boolean) => void;
  onToggleMovie: (movie: MovieDef) => void;
  onToggleFavoriteEp: (ep: number) => void;
  onSetEpNote: (ep: number, note: string) => void;
  onSetArcNote: (arcId: string, note: string) => void;
  epTitleCeiling?: number;
  spoilerSafeEpCeiling?: number;
  revealSpoilers?: boolean;
}

export const ArcDrawer: React.FC<ArcDrawerProps> = ({
  arc,
  onClose,
  onSelectArc,
  onOpenMovie,
  state,
  onToggleEpisode,
  onSetRange,
  onToggleArc,
  onToggleMovie,
  onToggleFavoriteEp,
  onSetEpNote,
  onSetArcNote,
  epTitleCeiling = 1,
  spoilerSafeEpCeiling = 1180,
  revealSpoilers = false,
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [hideFiller, setHideFiller] = useState(false);
  const [lastClickedEp, setLastClickedEp] = useState<number | null>(null);
  const [editingNoteEp, setEditingNoteEp] = useState<number | null>(null);

  React.useEffect(() => {
    setEditingNoteEp(null);
    setLastClickedEp(null);
  }, [arc?.id]);

  const episodes = useMemo(() => {
    if (!arc) return [];
    const list = getEpisodeList(arc.startEp, arc.endEp);
    return hideFiller ? list.filter((ep) => getEpisodeKind(ep) !== 'filler') : list;
  }, [arc, hideFiller]);

  const relatedMovies = useMemo(() => {
    if (!arc) return [];
    return MOVIES.filter(
      (m) => m.watchAfterEp >= arc.startEp && m.watchAfterEp <= arc.endEp
    );
  }, [arc]);

  const movieAfterEpMap = useMemo(() => {
    const map = new Map<number, MovieDef[]>();
    for (const m of relatedMovies) {
      const existing = map.get(m.watchAfterEp) || [];
      existing.push(m);
      map.set(m.watchAfterEp, existing);
    }
    return map;
  }, [relatedMovies]);

  if (!arc) return null;

  const saga = SAGAS.find((s) => s.id === arc.sagaId);
  const idx = ARCS.findIndex((a) => a.id === arc.id);
  const prevArc = idx > 0 ? ARCS[idx - 1] : null;
  const nextArc = idx < ARCS.length - 1 ? ARCS[idx + 1] : null;

  const allArcEps = getEpisodeList(arc.startEp, arc.endEp);
  const watchedAll = allArcEps.filter((ep) => state.watchedEpisodes[ep]).length;
  const totalAll = allArcEps.length;
  const pct = formatPercent(watchedAll, totalAll);
  const isCompleted = watchedAll === totalAll;
  const isInProgress = watchedAll > 0 && watchedAll < totalAll;

  const handleEpisodeClick = (ep: number, e: React.MouseEvent) => {
    if (e.shiftKey && lastClickedEp !== null && lastClickedEp >= arc.startEp && lastClickedEp <= arc.endEp) {
      const targetState = !state.watchedEpisodes[ep];
      onSetRange(lastClickedEp, ep, targetState, {
        label: `${targetState ? 'Marked' : 'Cleared'} episodes ${Math.min(lastClickedEp, ep)}–${Math.max(lastClickedEp, ep)}.`,
      });
    } else {
      onToggleEpisode(ep);
    }
    setLastClickedEp(ep);
  };

  return (
    <Drawer
      open={Boolean(arc)}
      onClose={onClose}
      title={
        <div className="flex items-center gap-3 min-w-0">
          <ArcIconTile id={arc.id} completed={isCompleted} inProgress={isInProgress} size="md" />
          <div className="min-w-0">
            <p className="type-eyebrow-s" style={{ color: 'var(--text-link)' }}>
              {saga?.name} Saga · Arc {arc.order}
            </p>
            <h2 className="type-title-xs truncate" style={{ color: 'var(--text-primary)' }}>
              {arc.name}
            </h2>
          </div>
        </div>
      }
      subtitle={
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <Badge dotTone={arc.category}>
            {arc.category === 'canon' ? 'Canon' : arc.category === 'mixed' ? 'Mixed' : 'Filler'}
          </Badge>
          {arc.fanFavoriteFiller && <Badge active>Fan favorite</Badge>}
          {arc.isOngoing && <Badge dotTone="alert">Seasonal</Badge>}
          <span className="type-text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
            Eps {arc.startEp}–{arc.endEp} ({totalAll} eps) · {arc.releaseSpan}
          </span>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Dreamy Illustrated Island Banner */}
        <div
          className="relative h-44 w-full overflow-hidden rounded-2xl border"
          style={{ borderColor: 'var(--border-default)' }}
        >
          <img
            src={getArcArt(arc.id, true)}
            alt={`${arc.name} illustration`}
            className="h-full w-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to top, rgba(10, 18, 30, 0.82) 0%, rgba(10, 18, 30, 0.22) 55%, transparent 100%)',
            }}
          />
          <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] opacity-90" style={{ color: 'var(--op-gold-bright)' }}>
                {saga?.name} Saga · Arc {arc.order}
              </p>
              <p className="font-nautical text-xl font-bold leading-tight" style={{ color: 'var(--amp-white)' }}>
                {arc.name}
              </p>
            </div>
            <span
              className="rounded-lg px-2.5 py-1 text-xs font-semibold tabular-nums shrink-0"
              style={{ backgroundColor: 'var(--op-gold)', color: 'var(--op-ink)' }}
            >
              {pct}%
            </span>
          </div>
        </div>

        {/* Summary & Arc Progress */}
        <div>
          <p className="type-text-m" style={{ color: 'var(--text-secondary)' }}>
            {arc.summary}
          </p>
          {arc.highlight && (
            <p className="mt-2 type-text-s" style={{ color: 'var(--text-muted)' }}>
              Key beat: <span style={{ color: 'var(--text-primary)' }}>{arc.highlight}</span>
            </p>
          )}
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="type-text-s tabular-nums" style={{ color: 'var(--text-primary)' }}>
                {watchedAll} of {totalAll} episodes watched
              </span>
              <span className="type-text-s tabular-nums" style={{ color: 'var(--text-link)' }}>
                {pct}%
              </span>
            </div>
            <Progress value={watchedAll} max={totalAll} size="md" label={`${arc.name} progress`} />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button variant="primary" onClick={() => onToggleArc(arc, true)} disabled={isCompleted}>
              <CheckCheck className="h-4 w-4" />
              {isCompleted ? 'Arc Completed' : 'Mark Arc Watched'}
            </Button>
            {watchedAll > 0 && (
              <Button variant="secondary" onClick={() => onToggleArc(arc, false)}>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Arc
              </Button>
            )}
            <div className="ml-auto flex items-center gap-1">
              <Button
                variant="tertiary-alt"
                size="small"
                disabled={!prevArc}
                onClick={() => prevArc && onSelectArc(prevArc)}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </Button>
              <Button
                variant="tertiary-alt"
                size="small"
                disabled={!nextArc || (!revealSpoilers && nextArc.startEp > spoilerSafeEpCeiling)}
                onClick={() => nextArc && onSelectArc(nextArc)}
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Movies & Specials That Slot Into This Arc */}
        {relatedMovies.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <Clapperboard className="h-4 w-4" style={{ color: 'var(--text-link)' }} />
              <h3 className="type-eyebrow-s" style={{ color: 'var(--text-primary)' }}>
                Movies & Specials in This Window
              </h3>
            </div>
            <div className="grid gap-2">
              {relatedMovies.map((movie) => {
                const watched = Boolean(state.watchedMovies[movie.id]);
                return (
                  <Card
                    key={movie.id}
                    subtle
                    className="flex items-center gap-3 p-3"
                  >
                    <MovieIconTile id={movie.id} completed={watched} size="sm" />
                    <button
                      type="button"
                      onClick={() => onOpenMovie(movie)}
                      className="min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <p className="type-text-s truncate" style={{ color: 'var(--text-primary)' }}>
                        {movie.format === 'movie' ? `Movie ${movie.number}` : 'Special'} · {movie.shortTitle}
                      </p>
                      <p className="type-text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
                        Watch after Ep {movie.watchAfterEp} · {movie.runtimeMin}m · {movie.year}
                      </p>
                    </button>
                    <Checkbox
                      checked={watched}
                      onChange={() => onToggleMovie(movie)}
                      ariaLabel={`Mark ${movie.title} watched`}
                    />
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        <Separator />

        {/* Episode Controls */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <h3 className="type-eyebrow-s" style={{ color: 'var(--text-primary)' }}>
                Episodes ({episodes.length})
              </h3>
              <span className="hidden sm:inline type-text-xs" style={{ color: 'var(--text-muted)' }}>
                Shift-click to select a range
              </span>
            </div>
            <div className="flex items-center gap-2">
              {arc.category !== 'filler' && allArcEps.some((ep) => getEpisodeKind(ep) === 'filler') && (
                <Button
                  variant={hideFiller ? 'primary' : 'secondary'}
                  size="small"
                  onClick={() => setHideFiller((v) => !v)}
                >
                  {hideFiller ? 'Filler Hidden' : 'Hide Filler'}
                </Button>
              )}
              <Tabs
                value={viewMode}
                onChange={setViewMode}
                options={[
                  { id: 'grid', label: 'Grid' },
                  { id: 'list', label: 'List' },
                ]}
              />
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-4 type-text-xs" style={{ color: 'var(--text-muted)' }}>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--dot-canon)' }} />
              Canon
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--dot-mixed)' }} />
              Mixed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--dot-filler)' }} />
              Filler
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clapperboard className="h-3 w-3" />
              Movie tie-in
            </span>
            {viewMode === 'grid' ? <Grid className="ml-auto h-3.5 w-3.5 opacity-60" /> : <List className="ml-auto h-3.5 w-3.5 opacity-60" />}
          </div>

          {/* Grid Matrix Mode */}
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-5 sm:grid-cols-8 gap-1.5">
              {episodes.map((ep) => {
                const watched = Boolean(state.watchedEpisodes[ep]);
                const kind = getEpisodeKind(ep);
                const isFav = Boolean(state.favoriteEpisodes[ep]);
                const hasNote = Boolean(state.episodeNotes[ep]);
                const isMilestone = Boolean(MILESTONE_EPISODES[ep]);
                const slotMovies = movieAfterEpMap.get(ep);
                const dotColor =
                  kind === 'canon'
                    ? 'var(--dot-canon)'
                    : kind === 'mixed'
                      ? 'var(--dot-mixed)'
                      : 'var(--dot-filler)';

                const showTitle = revealSpoilers || ep <= epTitleCeiling;
                const safeTitle = showTitle ? MILESTONE_EPISODES[ep] : undefined;
                return (
                  <button
                    key={ep}
                    type="button"
                    onClick={(e) => handleEpisodeClick(ep, e)}
                    title={
                      safeTitle
                        ? `Ep ${ep}: ${safeTitle} (${kind})`
                        : `Episode ${ep} (${kind})${slotMovies && (revealSpoilers || ep <= epTitleCeiling) ? ` — watch ${slotMovies.map((m) => m.shortTitle).join(', ')} after` : ''}`
                    }
                    style={{
                      backgroundColor: watched ? 'var(--bg-accent)' : 'var(--bg-elevated)',
                      color: watched ? 'var(--amp-white)' : 'var(--text-primary)',
                      borderColor: watched
                        ? 'var(--bg-accent)'
                        : isMilestone
                          ? 'var(--border-strong)'
                          : 'var(--border-default)',
                      borderStyle: !watched && kind === 'filler' ? 'dashed' : 'solid',
                    }}
                    className="relative flex flex-col items-center justify-center h-11 rounded-lg border type-text-xs tabular-nums cursor-pointer transition-all duration-150 hover:border-[var(--text-link)]"
                  >
                    <span className={isMilestone ? 'font-semibold' : ''}>{ep}</span>
                    <span className="mt-0.5 flex items-center gap-0.5">
                      {!watched && (
                        <span
                          className="h-1 w-1 rounded-full"
                          style={{ backgroundColor: dotColor }}
                        />
                      )}
                      {isFav && (
                        <Star className="h-2.5 w-2.5 fill-current" />
                      )}
                      {slotMovies && (
                        <Clapperboard className="h-2.5 w-2.5 opacity-90" />
                      )}
                      {hasNote && (
                        <MessageSquare className="h-2 w-2 opacity-85" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            /* Detailed List Mode */
            <div className="divide-y rounded-xl border overflow-hidden" style={{ borderColor: 'var(--border-default)' }}>
              {episodes.map((ep) => {
                const watched = Boolean(state.watchedEpisodes[ep]);
                const kind = getEpisodeKind(ep);
                const isFav = Boolean(state.favoriteEpisodes[ep]);
                const title = revealSpoilers || ep <= epTitleCeiling ? MILESTONE_EPISODES[ep] : undefined;
                const note = state.episodeNotes[ep] || '';
                const slotMovies = movieAfterEpMap.get(ep);
                const isEditing = editingNoteEp === ep;

                return (
                  <div
                    key={ep}
                    style={{
                      backgroundColor: watched ? 'var(--bg-accent-softer)' : 'var(--bg-elevated)',
                      borderColor: 'var(--border-default)',
                    }}
                    className="px-3.5 py-2.5 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Checkbox
                        checked={watched}
                        onChange={() => onToggleEpisode(ep)}
                        ariaLabel={`Toggle Episode ${ep}`}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="type-text-s tabular-nums" style={{ color: 'var(--text-primary)' }}>
                            Ep {ep}
                          </span>
                          <Badge dotTone={kind}>
                            {kind === 'canon' ? 'Canon' : kind === 'mixed' ? 'Mixed' : 'Filler'}
                          </Badge>
                          {title && (
                            <span
                              className="type-text-xs truncate max-w-[260px] sm:max-w-none"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              {title}
                            </span>
                          )}
                        </div>
                        {slotMovies && (
                          <div className="mt-1 flex flex-wrap gap-1.5">
                            {slotMovies.map((m) => (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => onOpenMovie(m)}
                                className="inline-flex items-center gap-1 type-text-xs cursor-pointer hover:underline"
                                style={{ color: 'var(--text-link)' }}
                              >
                                <Clapperboard className="h-3 w-3" />
                                Watch {m.shortTitle} next
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          variant="tertiary-alt"
                          size="small"
                          iconOnly
                          title="Mark up to this episode"
                          aria-label={`Mark episodes up to ${ep}`}
                          onClick={() =>
                            onSetRange(arc.startEp, ep, true, {
                              skipFiller: state.settings.skipFiller,
                              label: `Marked episodes ${arc.startEp}–${ep} watched.`,
                            })
                          }
                        >
                          <FastForward className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="tertiary-alt"
                          size="small"
                          iconOnly
                          aria-label={`Add note for episode ${ep}`}
                          onClick={() => setEditingNoteEp(isEditing ? null : ep)}
                        >
                          <MessageSquare
                            className={`h-3.5 w-3.5 ${note ? 'text-[var(--text-link)]' : ''}`}
                          />
                        </Button>
                        <Button
                          variant="tertiary-alt"
                          size="small"
                          iconOnly
                          aria-label={`Favorite episode ${ep}`}
                          onClick={() => onToggleFavoriteEp(ep)}
                        >
                          <Star
                            className={`h-3.5 w-3.5 ${isFav ? 'fill-current text-[var(--text-link)]' : ''
                              }`}
                          />
                        </Button>
                      </div>
                    </div>
                    {isEditing && (
                      <div className="mt-2 pl-7">
                        <textarea
                          rows={2}
                          maxLength={1000}
                          value={note}
                          onChange={(e) => onSetEpNote(ep, e.target.value)}
                          placeholder={`Add a note for Episode ${ep}...`}
                          style={{
                            backgroundColor: 'var(--bg-page)',
                            borderColor: 'var(--border-default)',
                            color: 'var(--text-primary)',
                          }}
                          className="w-full rounded-lg border p-2 type-text-xs focus:border-[var(--text-link)]"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <Separator />

        {/* Arc Notes */}
        <div className="space-y-2">
          <label
            htmlFor="arc-notes-field"
            className="block type-eyebrow-s"
            style={{ color: 'var(--text-primary)' }}
          >
            Your Arc Notes
          </label>
          <textarea
            id="arc-notes-field"
            rows={3}
            maxLength={1000}
            value={state.arcNotes[arc.id] || ''}
            onChange={(e) => onSetArcNote(arc.id, e.target.value)}
            placeholder={`Favorite moment, rating thoughts, or where you stopped in ${arc.name}...`}
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-default)',
              color: 'var(--text-primary)',
            }}
            className="w-full rounded-xl border p-3 type-text-s placeholder:text-[var(--text-disabled)] focus:border-[var(--text-link)]"
          />
        </div>
      </div>
    </Drawer>
  );
};
