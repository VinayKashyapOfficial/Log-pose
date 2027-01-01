import React, { useMemo, useState } from 'react';
import { Check, Clapperboard, Eye, EyeOff, Lock, Search } from 'lucide-react';
import { getArcArt } from '../data/arcArtwork';
import { ARCS } from '../data/arcs';
import { FILLER_EPISODES, getEpisodeKind, MILESTONE_EPISODES } from '../data/episodesMeta';
import { MOVIES } from '../data/movies';
import type { ArcDef, EpisodeKind, MovieDef, TrackerState } from '../types';
import { formatPercent } from '../utils/format';
import { Badge, Button, Card, Checkbox, Chip, Empty, Input, Progress } from '../components/core-ui';
import { ArcIconTile } from '../components/IconTile';

interface EpisodesViewProps {
  state: TrackerState;
  spoilerSafeEpCeiling: number;
  epTitleCeiling: number;
  revealSpoilers: boolean;
  onToggleRevealSpoilers: () => void;
  onOpenArc: (arc: ArcDef) => void;
  onOpenMovie: (movie: MovieDef) => void;
  onToggleArc: (arc: ArcDef, forceWatched?: boolean) => void;
  onToggleEpisode: (ep: number) => void;
  searchInputRef?: React.RefObject<HTMLInputElement>;
}

export const EpisodesView: React.FC<EpisodesViewProps> = ({
  state,
  spoilerSafeEpCeiling,
  epTitleCeiling,
  revealSpoilers,
  onToggleRevealSpoilers,
  onOpenArc,
  onOpenMovie,
  onToggleArc,
  onToggleEpisode,
  searchInputRef,
}) => {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | EpisodeKind>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unwatched' | 'in-progress' | 'completed'>('all');

  const parsedEpQuery = useMemo(() => {
    const trimmed = query.trim();
    if (/^\d+$/.test(trimmed)) {
      const n = Number.parseInt(trimmed, 10);
      if (n >= 1 && n <= 1180) return n;
    }
    return null;
  }, [query]);

  const enrichedArcs = useMemo(() => {
    return ARCS.map((arc) => {
      const unlocked = revealSpoilers || arc.startEp <= spoilerSafeEpCeiling;
      const skip = state.settings.skipFiller && arc.category !== 'filler';
      let done = 0;
      let total = 0;
      for (let ep = arc.startEp; ep <= arc.endEp; ep += 1) {
        if (skip && FILLER_EPISODES.has(ep)) continue;
        total += 1;
        if (state.watchedEpisodes[ep]) done += 1;
      }
      const status: 'unwatched' | 'in-progress' | 'completed' =
        done === 0 ? 'unwatched' : done >= total ? 'completed' : 'in-progress';
      const moviesInArc = MOVIES.filter(
        (m) => m.watchAfterEp >= arc.startEp && m.watchAfterEp <= arc.endEp && m.format === 'movie'
      );
      return { arc, done, total, status, unlocked, moviesInArc };
    });
  }, [state.watchedEpisodes, state.settings.skipFiller, revealSpoilers, spoilerSafeEpCeiling]);

  const filteredArcs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enrichedArcs.filter(({ arc, status, unlocked }) => {
      if (categoryFilter !== 'all' && arc.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && status !== statusFilter) return false;
      if (!q) return true;
      if (parsedEpQuery !== null && parsedEpQuery >= arc.startEp && parsedEpQuery <= arc.endEp) {
        return true;
      }
      if (!unlocked) return false; // Never match hidden spoiler names when searching!
      return arc.name.toLowerCase().includes(q) || arc.summary.toLowerCase().includes(q);
    });
  }, [enrichedArcs, categoryFilter, statusFilter, query, parsedEpQuery]);

  const matchedEpisodeCard = useMemo(() => {
    if (parsedEpQuery === null) return null;
    const arc = ARCS.find((a) => parsedEpQuery >= a.startEp && parsedEpQuery <= a.endEp);
    if (!arc) return null;
    const unlocked = revealSpoilers || arc.startEp <= spoilerSafeEpCeiling;
    const showTitle = revealSpoilers || parsedEpQuery <= epTitleCeiling;
    return {
      ep: parsedEpQuery,
      arc,
      unlocked,
      kind: getEpisodeKind(parsedEpQuery),
      title: showTitle ? MILESTONE_EPISODES[parsedEpQuery] : undefined,
    };
  }, [parsedEpQuery, revealSpoilers, spoilerSafeEpCeiling, epTitleCeiling]);

  return (
    <div className="space-y-6 amp-animate-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="type-eyebrow-s" style={{ color: 'var(--op-gold-bright)' }}>
            49 Arcs · Episodes 1–1,180 · Exact Order
          </p>
          <h1 className="mt-1 font-nautical type-title-l" style={{ color: 'var(--text-primary)' }}>
            Arcs & Episodes
          </h1>
        </div>
        <Button variant="secondary" size="small" onClick={onToggleRevealSpoilers}>
          {revealSpoilers ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          {revealSpoilers ? 'Spoilers Visible' : 'Spoiler-Free (Locked)'}
        </Button>
      </div>

      {/* Clean Search & Filter Bar */}
      <Card subtle className="p-4 space-y-3">
        <Input
          ref={searchInputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onClear={() => setQuery('')}
          leadingIcon={<Search className="h-4 w-4" />}
          placeholder="Search arc name or episode number (e.g. 92)..."
          aria-label="Search arcs and episodes"
        />
        <div className="flex flex-wrap items-center gap-2">
          <Chip selected={categoryFilter === 'all'} onClick={() => setCategoryFilter('all')}>All</Chip>
          <Chip dotTone="canon" selected={categoryFilter === 'canon'} onClick={() => setCategoryFilter('canon')}>Canon</Chip>
          <Chip dotTone="mixed" selected={categoryFilter === 'mixed'} onClick={() => setCategoryFilter('mixed')}>Mixed</Chip>
          <Chip dotTone="filler" selected={categoryFilter === 'filler'} onClick={() => setCategoryFilter('filler')}>Filler</Chip>
          <span className="mx-1 h-4 w-px hidden sm:inline-block" style={{ backgroundColor: 'var(--divider)' }} />
          {(['all', 'unwatched', 'in-progress', 'completed'] as const).map((st) => (
            <Chip key={st} selected={statusFilter === st} onClick={() => setStatusFilter(st)}>
              {st === 'all' ? 'Any status' : st === 'unwatched' ? 'Not started' : st === 'in-progress' ? 'In progress' : 'Completed'}
            </Chip>
          ))}
        </div>
      </Card>

      {matchedEpisodeCard && (
        <Card className="p-4 flex flex-wrap items-center justify-between gap-4" style={{ borderColor: 'var(--op-gold)' }}>
          <div className="flex items-center gap-3 min-w-0">
            <ArcIconTile id={matchedEpisodeCard.arc.id} completed={Boolean(state.watchedEpisodes[matchedEpisodeCard.ep])} size="sm" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="type-text-s font-semibold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                  Episode {matchedEpisodeCard.ep} · {matchedEpisodeCard.unlocked ? matchedEpisodeCard.arc.name : 'Uncharted Arc'}
                </p>
                <Badge dotTone={matchedEpisodeCard.kind}>{matchedEpisodeCard.kind}</Badge>
              </div>
              <p className="type-text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                {matchedEpisodeCard.title || 'Spoiler-protected title'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={state.watchedEpisodes[matchedEpisodeCard.ep] ? 'secondary' : 'primary'}
              size="small"
              onClick={() => onToggleEpisode(matchedEpisodeCard.ep)}
            >
              <Check className="h-3.5 w-3.5" />
              {state.watchedEpisodes[matchedEpisodeCard.ep] ? 'Watched' : 'Mark Watched'}
            </Button>
            {matchedEpisodeCard.unlocked && (
              <Button variant="secondary" size="small" onClick={() => onOpenArc(matchedEpisodeCard.arc)}>
                Open Arc
              </Button>
            )}
          </div>
        </Card>
      )}

      {filteredArcs.length === 0 ? (
        <Empty
          icon={<Search className="h-5 w-5" />}
          title="No matching arcs"
          description="Try a different episode number or clear your filters."
          action={
            <Button variant="secondary" onClick={() => { setQuery(''); setCategoryFilter('all'); setStatusFilter('all'); }}>
              Reset
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredArcs.map(({ arc, done, total, status, unlocked, moviesInArc }) => {
            const pct = formatPercent(done, total);
            const completed = status === 'completed';
            const inProgress = status === 'in-progress';
            const art = getArcArt(arc.id, unlocked);

            return (
              <Card
                key={arc.id}
                interactive={unlocked}
                onClick={() => { if (unlocked) onOpenArc(arc); }}
                className={`overflow-hidden flex flex-col ${unlocked ? '' : 'opacity-80'}`}
                style={{
                  borderColor: inProgress ? 'var(--op-gold)' : 'var(--border-default)',
                }}
              >
                {/* Unique Arc Artwork Banner */}
                <div className="relative h-32 w-full overflow-hidden">
                  <img
                    src={art}
                    alt={unlocked ? arc.name : 'Uncharted Island'}
                    className={`h-full w-full object-cover ${unlocked ? 'transition-transform duration-500 hover:scale-105' : 'brightness-50'}`}
                  />
                  <div
                    className="absolute inset-0"
                    style={{ background: 'linear-gradient(to top, rgba(7, 12, 20, 0.92), transparent 65%)' }}
                  />
                  {!unlocked && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
                      <Lock className="h-5 w-5" style={{ color: 'var(--op-gold-bright)' }} />
                      <span className="font-nautical text-xs font-bold tracking-wider" style={{ color: 'var(--text-primary)' }}>
                        Uncharted Arc #{arc.order}
                      </span>
                    </div>
                  )}
                  <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                    <span className="font-nautical text-sm font-bold truncate" style={{ color: 'var(--amp-white)' }}>
                      {unlocked ? arc.name : `Unlocks at Ep ${arc.startEp}`}
                    </span>
                    <span
                      className="rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums shrink-0"
                      style={{
                        backgroundColor: completed ? 'var(--op-gold)' : inProgress ? 'var(--op-crimson)' : 'rgba(7, 12, 20, 0.78)',
                        color: completed ? 'var(--op-ink)' : 'var(--amp-white)',
                      }}
                    >
                      {pct}%
                    </span>
                  </div>
                </div>

                <div className="p-4 flex flex-col gap-3 flex-1 justify-between">
                  <div className="flex items-start gap-3">
                    <ArcIconTile id={arc.id} completed={completed} inProgress={inProgress} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="type-text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
                        Eps {arc.startEp}–{arc.endEp} · {total} eps
                      </p>
                      <p className="mt-1 type-text-xs line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                        {unlocked ? arc.summary : 'Reach this point in your voyage to reveal details without spoilers.'}
                      </p>
                    </div>
                    <Checkbox
                      checked={completed}
                      indeterminate={inProgress}
                      disabled={!unlocked}
                      onChange={() => onToggleArc(arc)}
                      ariaLabel={`Toggle Arc ${arc.order}`}
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge dotTone={arc.category}>
                        {arc.category === 'canon' ? 'Canon' : arc.category === 'mixed' ? 'Mixed' : 'Filler'}
                      </Badge>
                      {unlocked &&
                        moviesInArc.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenMovie(m);
                            }}
                            className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] cursor-pointer"
                            style={{
                              backgroundColor: state.watchedMovies[m.id] ? 'var(--bg-accent-soft)' : 'var(--bg-surface)',
                              borderColor: 'var(--border-default)',
                              color: state.watchedMovies[m.id] ? 'var(--op-gold-bright)' : 'var(--text-secondary)',
                            }}
                          >
                            <Clapperboard className="h-3 w-3" />
                            {revealSpoilers || m.watchAfterEp <= spoilerSafeEpCeiling ? m.shortTitle : `Movie #${m.number}`}
                          </button>
                        ))}
                    </div>
                    <Progress value={done} max={total} size="sm" />
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
