import React from 'react';
import { Calendar, Check, Clock, Compass, Heart, Star } from 'lucide-react';
import { ARCS } from '../data/arcs';
import { SAGAS } from '../data/sagas';
import type { ArcDef, MovieDef, TrackerState } from '../types';
import { formatMinutes } from '../utils/format';
import { Badge, Button, Card, Drawer, Separator } from './core-ui';
import { MovieIconTile } from './IconTile';

interface MovieDrawerProps {
  movie: MovieDef | null;
  onClose: () => void;
  onOpenArc: (arc: ArcDef) => void;
  state: TrackerState;
  onToggleWatched: (movie: MovieDef) => void;
  onToggleFavorite: (id: string) => void;
  onSetRating: (id: string, rating: number) => void;
  onSetDate: (id: string, date: string) => void;
  onSetNote: (id: string, note: string) => void;
  onMarkPrologue: (start: number, end: number, label: string) => void;
}

const CONTINUITY_LABEL: Record<MovieDef['continuity'], string> = {
  'non-canon': 'Non-Canon Original',
  recap: 'Recap / Remake',
  'semi-canon': 'Semi-Canon',
  'tie-in': 'Arc Tie-In Film',
};

const CONTINUITY_DOT: Record<MovieDef['continuity'], 'filler' | 'mixed' | 'canon' | 'special'> = {
  'non-canon': 'filler',
  recap: 'mixed',
  'semi-canon': 'special',
  'tie-in': 'canon',
};

export const MovieDrawer: React.FC<MovieDrawerProps> = ({
  movie,
  onClose,
  onOpenArc,
  state,
  onToggleWatched,
  onToggleFavorite,
  onSetRating,
  onSetDate,
  onSetNote,
  onMarkPrologue,
}) => {
  if (!movie) return null;

  const watched = Boolean(state.watchedMovies[movie.id]);
  const isFav = Boolean(state.favoriteMovies[movie.id]);
  const rating = state.movieRatings[movie.id] || 0;
  const dateWatched = state.movieDates[movie.id] || '';
  const note = state.movieNotes[movie.id] || '';
  const saga = SAGAS.find((s) => s.id === movie.sagaId);
  const surroundingArc = ARCS.find(
    (a) => movie.watchAfterEp >= a.startEp && movie.watchAfterEp <= a.endEp
  );

  const prologueWatched =
    movie.prologueRange &&
    Array.from(
      { length: movie.prologueRange[1] - movie.prologueRange[0] + 1 },
      (_, i) => movie.prologueRange![0] + i
    ).every((ep) => state.watchedEpisodes[ep]);

  return (
    <Drawer
      open={Boolean(movie)}
      onClose={onClose}
      widthClass="max-w-xl"
      title={
        <div className="flex items-center gap-3 min-w-0">
          <MovieIconTile id={movie.id} completed={watched} size="md" />
          <div className="min-w-0">
            <p className="type-eyebrow-s" style={{ color: 'var(--text-link)' }}>
              {movie.format === 'movie' ? `Theatrical Film #${movie.number}` : 'TV Special'} · {movie.year}
            </p>
            <h2 className="type-title-xs truncate" style={{ color: 'var(--text-primary)' }}>
              {movie.shortTitle}
            </h2>
          </div>
        </div>
      }
      subtitle={
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <Badge dotTone={CONTINUITY_DOT[movie.continuity]}>
            {CONTINUITY_LABEL[movie.continuity]}
          </Badge>
          {movie.odaInvolved && <Badge active>Oda Involved</Badge>}
          {movie.mustWatch && <Badge dotTone="canon">Fan Essential</Badge>}
        </div>
      }
    >
      <div className="space-y-6">
        <div>
          <h3 className="type-text-l font-semibold" style={{ color: 'var(--text-primary)' }}>
            {movie.title}
          </h3>
          <p className="mt-2 type-text-m" style={{ color: 'var(--text-secondary)' }}>
            {movie.summary}
          </p>

          <div className="mt-4 flex flex-wrap gap-4 type-text-s" style={{ color: 'var(--text-muted)' }}>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Clock className="h-4 w-4" />
              {formatMinutes(movie.runtimeMin)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              {movie.year}
            </span>
            {saga && (
              <span className="inline-flex items-center gap-1.5">
                <Compass className="h-4 w-4" />
                {saga.name} Saga
              </span>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Button
              variant={watched ? 'secondary' : 'primary'}
              onClick={() => onToggleWatched(movie)}
            >
              <Check className="h-4 w-4" />
              {watched ? 'Watched — Click to Undo' : 'Mark as Watched'}
            </Button>
            <Button
              variant="secondary"
              onClick={() => onToggleFavorite(movie.id)}
            >
              <Heart className={`h-4 w-4 ${isFav ? 'fill-current text-[var(--text-link)]' : ''}`} />
              {isFav ? 'Favorited' : 'Favorite'}
            </Button>
          </div>
        </div>

        {/* Watch Order Placement */}
        <Card subtle className="p-4 space-y-2">
          <p className="type-eyebrow-s" style={{ color: 'var(--text-link)' }}>
            Recommended Watch Order
          </p>
          <p className="type-text-s" style={{ color: 'var(--text-primary)' }}>
            {movie.watchNote}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {surroundingArc && (
              <Button
                variant="tertiary"
                size="small"
                onClick={() => {
                  onClose();
                  onOpenArc(surroundingArc);
                }}
              >
                Open {surroundingArc.shortName} (Eps {surroundingArc.startEp}–{surroundingArc.endEp})
              </Button>
            )}
            {movie.prologueRange && (
              <Button
                variant="secondary"
                size="small"
                disabled={Boolean(prologueWatched)}
                onClick={() =>
                  onMarkPrologue(
                    movie.prologueRange![0],
                    movie.prologueRange![1],
                    `Marked prologue Eps ${movie.prologueRange![0]}–${movie.prologueRange![1]} watched.`
                  )
                }
              >
                {prologueWatched
                  ? `Prologue Eps ${movie.prologueRange[0]}–${movie.prologueRange[1]} Watched`
                  : `Mark Prologue Eps ${movie.prologueRange[0]}–${movie.prologueRange[1]}`}
              </Button>
            )}
          </div>
        </Card>

        <Separator />

        {/* Personal Rating */}
        <div className="space-y-2">
          <p className="type-eyebrow-s" style={{ color: 'var(--text-primary)' }}>
            Your Rating
          </p>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((star) => {
              const filled = star <= rating;
              return (
                <button
                  key={star}
                  type="button"
                  onClick={() => onSetRating(movie.id, star === rating ? 0 : star)}
                  aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                  style={{
                    backgroundColor: filled ? 'var(--bg-accent-soft)' : 'var(--bg-surface)',
                    borderColor: filled ? 'var(--text-link)' : 'var(--border-default)',
                    color: filled ? 'var(--text-link)' : 'var(--text-muted)',
                  }}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border cursor-pointer transition-all hover:border-[var(--text-link)]"
                >
                  <Star className={`h-4 w-4 ${filled ? 'fill-current' : ''}`} />
                </button>
              );
            })}
            <span className="ml-2 type-text-s tabular-nums" style={{ color: 'var(--text-muted)' }}>
              {rating > 0 ? `${rating} / 5` : 'Not rated'}
            </span>
          </div>
        </div>

        {/* Date Watched */}
        <div className="space-y-2">
          <label
            htmlFor="movie-date-input"
            className="block type-eyebrow-s"
            style={{ color: 'var(--text-primary)' }}
          >
            Date Watched
          </label>
          <input
            id="movie-date-input"
            type="date"
            value={dateWatched}
            onChange={(e) => onSetDate(movie.id, e.target.value)}
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-default)',
              color: 'var(--text-primary)',
            }}
            className="h-9 rounded-lg border px-3 type-text-s focus:border-[var(--text-link)]"
          />
        </div>

        {/* Personal Notes */}
        <div className="space-y-2">
          <label
            htmlFor="movie-notes-input"
            className="block type-eyebrow-s"
            style={{ color: 'var(--text-primary)' }}
          >
            Your Review & Notes
          </label>
          <textarea
            id="movie-notes-input"
            rows={4}
            maxLength={1000}
            value={note}
            onChange={(e) => onSetNote(movie.id, e.target.value)}
            placeholder="Write what stood out, favorite fight, soundtrack, or who you watched it with..."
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
