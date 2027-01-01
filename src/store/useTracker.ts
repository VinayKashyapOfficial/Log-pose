import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ARCS } from '../data/arcs';
import { FILLER_EPISODES, getEpisodeKind } from '../data/episodesMeta';
import { MOVIES, THEATRICAL_MOVIES } from '../data/movies';
import { SAGAS, TOTAL_EPISODES } from '../data/sagas';
import type { ArcDef, MovieDef, ToastItem, TrackerState } from '../types';
import {
  csvEscape,
  decryptJSON,
  encryptJSON,
  isEncryptedEnvelope,
  safeJsonParse,
  sanitizeTrackerPayload,
} from '../utils/crypto';
import { downloadTextFile } from '../utils/format';

const LEGACY_STORAGE_KEY = 'one_piece_log_pose_v1';
const vaultStorageKey = (userId: string) => `one_piece_log_pose_vault_${userId}`;
const vaultAad = (userId: string) => `log-pose-v2:${userId}`;

export type SyncStatus = 'loading' | 'saving' | 'saved' | 'error';

const DEFAULT_STATE: TrackerState = {
  version: 1,
  watchedEpisodes: {},
  watchedMovies: {},
  favoriteEpisodes: {},
  favoriteMovies: {},
  movieRatings: {},
  movieDates: {},
  movieNotes: {},
  episodeNotes: {},
  arcNotes: {},
  settings: {
    skipFiller: true,
    includeMoviesInTime: true,
    skipIntroOutro: true,
    episodesPerDay: 4,
    theme: 'dark',
    revealSpoilers: false,
  },
};

function normalizeState(raw: unknown): TrackerState {
  const clean = sanitizeTrackerPayload(raw) as unknown as Partial<TrackerState>;
  return {
    ...DEFAULT_STATE,
    ...clean,
    watchedEpisodes: clean.watchedEpisodes ?? {},
    watchedMovies: clean.watchedMovies ?? {},
    favoriteEpisodes: clean.favoriteEpisodes ?? {},
    favoriteMovies: clean.favoriteMovies ?? {},
    movieRatings: clean.movieRatings ?? {},
    movieDates: clean.movieDates ?? {},
    movieNotes: clean.movieNotes ?? {},
    episodeNotes: clean.episodeNotes ?? {},
    arcNotes: clean.arcNotes ?? {},
    settings: {
      ...DEFAULT_STATE.settings,
      ...(clean.settings ?? {}),
      theme: 'dark',
    },
  };
}

export function useTracker(userId: string, vaultKey: CryptoKey) {
  const [state, setState] = useState<TrackerState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('loading');
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastTimers = useRef<Record<string, number>>({});
  const loadFailedRef = useRef(false);
  const skipNextSaveRef = useRef(true);
  const saveTimerRef = useRef<number | null>(null);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    if (toastTimers.current[id]) {
      window.clearTimeout(toastTimers.current[id]);
      delete toastTimers.current[id];
    }
  }, []);

  const pushToast = useCallback(
    (message: string, opts?: { actionLabel?: string; onAction?: () => void; tone?: 'default' | 'danger' }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, ...opts }]);
      toastTimers.current[id] = window.setTimeout(() => dismissToast(id), 4200);
    },
    [dismissToast]
  );

  // Load & decrypt user's local progress vault with AES-256-GCM.
  useEffect(() => {
    let cancelled = false;
    setHydrated(false);
    setSyncStatus('loading');
    loadFailedRef.current = false;
    skipNextSaveRef.current = true;

    (async () => {
      const storageKey = vaultStorageKey(userId);
      const aad = vaultAad(userId);
      let raw: string | null = null;
      try {
        raw = localStorage.getItem(storageKey);
      } catch {
        if (cancelled) return;
        loadFailedRef.current = true;
        setSyncStatus('error');
        setHydrated(true);
        pushToast('Browser storage is blocked. Changes cannot be saved.', { tone: 'danger' });
        return;
      }

      if (raw) {
        try {
          const parsed = safeJsonParse<unknown>(raw);
          if (!isEncryptedEnvelope(parsed)) {
            throw new Error('Invalid vault envelope');
          }
          const decrypted = await decryptJSON<unknown>(vaultKey, parsed, aad);
          if (cancelled) return;
          setState(normalizeState(decrypted));
          setSyncStatus('saved');
          setHydrated(true);
          return;
        } catch {
          if (cancelled) return;
          loadFailedRef.current = true;
          setSyncStatus('error');
          setHydrated(true);
          pushToast('Could not decrypt local save. Edits paused to prevent overwrite.', { tone: 'danger' });
          return;
        }
      }

      // First time this local account opens: seed from any legacy unencrypted local progress if present.
      let initial = DEFAULT_STATE;
      try {
        const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
        if (legacy) {
          initial = normalizeState(safeJsonParse<unknown>(legacy));
        }
      } catch {
        initial = DEFAULT_STATE;
      }

      try {
        const envelope = await encryptJSON(vaultKey, initial, aad);
        if (cancelled) return;
        localStorage.setItem(storageKey, JSON.stringify(envelope));
        try {
          localStorage.removeItem(LEGACY_STORAGE_KEY);
        } catch {
          // ignore cleanup failure
        }
        setState(initial);
        setSyncStatus('saved');
      } catch {
        if (cancelled) return;
        setState(initial);
        setSyncStatus('error');
      }
      setHydrated(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [userId, vaultKey, pushToast]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
  }, []);

  // Debounced AES-256-GCM encrypted save to this device whenever progress changes.
  useEffect(() => {
    if (!hydrated || loadFailedRef.current) return;
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }

    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }
    setSyncStatus('saving');

    saveTimerRef.current = window.setTimeout(async () => {
      try {
        const envelope = await encryptJSON(vaultKey, state, vaultAad(userId));
        localStorage.setItem(vaultStorageKey(userId), JSON.stringify(envelope));
        setSyncStatus('saved');
      } catch {
        setSyncStatus('error');
      }
    }, 250);

    return () => {
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, [state, userId, vaultKey, hydrated]);

  const toggleEpisode = useCallback((ep: number) => {
    setState((prev) => {
      const next = { ...prev.watchedEpisodes };
      if (next[ep]) delete next[ep];
      else next[ep] = true;
      return {
        ...prev,
        watchedEpisodes: next,
        settings: { ...prev.settings, lastUpdated: new Date().toISOString() },
      };
    });
  }, []);

  const setEpisodeRange = useCallback(
    (start: number, end: number, watched: boolean, opts?: { skipFiller?: boolean; label?: string }) => {
      const lo = Math.max(1, Math.min(start, end));
      const hi = Math.min(TOTAL_EPISODES, Math.max(start, end));
      setState((prev) => {
        const snapshot = { ...prev.watchedEpisodes };
        const next = { ...prev.watchedEpisodes };
        let changed = 0;
        for (let ep = lo; ep <= hi; ep += 1) {
          if (opts?.skipFiller && watched && FILLER_EPISODES.has(ep)) continue;
          if (watched && !next[ep]) {
            next[ep] = true;
            changed += 1;
          } else if (!watched && next[ep]) {
            delete next[ep];
            changed += 1;
          }
        }
        if (changed > 0 && opts?.label) {
          pushToast(opts.label, {
            actionLabel: 'Undo',
            onAction: () => setState((cur) => ({ ...cur, watchedEpisodes: snapshot })),
          });
        }
        return {
          ...prev,
          watchedEpisodes: next,
          settings: { ...prev.settings, lastUpdated: new Date().toISOString() },
        };
      });
    },
    [pushToast]
  );

  const markUpToEpisode = useCallback(
    (targetEp: number, skipFiller: boolean) => {
      const clamped = Math.max(1, Math.min(TOTAL_EPISODES, Math.floor(targetEp)));
      setState((prev) => {
        const snapshot = { ...prev.watchedEpisodes };
        const next: Record<number, true> = {};
        for (let ep = 1; ep <= clamped; ep += 1) {
          if (skipFiller && FILLER_EPISODES.has(ep)) continue;
          next[ep] = true;
        }
        pushToast(`Marked episodes 1–${clamped} watched${skipFiller ? ' (filler skipped)' : ''}.`, {
          actionLabel: 'Undo',
          onAction: () => setState((cur) => ({ ...cur, watchedEpisodes: snapshot })),
        });
        return {
          ...prev,
          watchedEpisodes: next,
          settings: { ...prev.settings, lastUpdated: new Date().toISOString() },
        };
      });
    },
    [pushToast]
  );

  const toggleArcWatched = useCallback(
    (arc: ArcDef, forceWatched?: boolean) => {
      setState((prev) => {
        const skipFiller = prev.settings.skipFiller && arc.category !== 'filler';
        let total = 0;
        let done = 0;
        for (let ep = arc.startEp; ep <= arc.endEp; ep += 1) {
          if (skipFiller && FILLER_EPISODES.has(ep)) continue;
          total += 1;
          if (prev.watchedEpisodes[ep]) done += 1;
        }
        const shouldMark = forceWatched ?? done < total;
        const snapshot = { ...prev.watchedEpisodes };
        const next = { ...prev.watchedEpisodes };
        for (let ep = arc.startEp; ep <= arc.endEp; ep += 1) {
          if (shouldMark) {
            if (skipFiller && FILLER_EPISODES.has(ep)) continue;
            next[ep] = true;
          } else {
            delete next[ep];
          }
        }
        pushToast(
          shouldMark ? `Marked ${arc.shortName} watched.` : `Cleared progress for ${arc.shortName}.`,
          {
            actionLabel: 'Undo',
            onAction: () => setState((cur) => ({ ...cur, watchedEpisodes: snapshot })),
          }
        );
        return {
          ...prev,
          watchedEpisodes: next,
          settings: { ...prev.settings, lastUpdated: new Date().toISOString() },
        };
      });
    },
    [pushToast]
  );

  const toggleMovieWatched = useCallback(
    (movie: MovieDef) => {
      setState((prev) => {
        const next = { ...prev.watchedMovies };
        const nextDates = { ...prev.movieDates };
        const nowWatched = !next[movie.id];
        if (nowWatched) {
          next[movie.id] = true;
          if (!nextDates[movie.id]) {
            nextDates[movie.id] = new Date().toISOString().slice(0, 10);
          }
          pushToast(`Watched ${movie.shortTitle}.`);
        } else {
          delete next[movie.id];
        }
        return {
          ...prev,
          watchedMovies: next,
          movieDates: nextDates,
          settings: { ...prev.settings, lastUpdated: new Date().toISOString() },
        };
      });
    },
    [pushToast]
  );

  const toggleFavoriteEpisode = useCallback((ep: number) => {
    setState((prev) => {
      const next = { ...prev.favoriteEpisodes };
      if (next[ep]) delete next[ep];
      else next[ep] = true;
      return { ...prev, favoriteEpisodes: next };
    });
  }, []);

  const toggleFavoriteMovie = useCallback((id: string) => {
    setState((prev) => {
      const next = { ...prev.favoriteMovies };
      if (next[id]) delete next[id];
      else next[id] = true;
      return { ...prev, favoriteMovies: next };
    });
  }, []);

  const setMovieRating = useCallback((id: string, rating: number) => {
    setState((prev) => {
      const next = { ...prev.movieRatings };
      if (rating <= 0) delete next[id];
      else next[id] = rating;
      return { ...prev, movieRatings: next };
    });
  }, []);

  const setMovieDate = useCallback((id: string, date: string) => {
    setState((prev) => {
      const next = { ...prev.movieDates };
      if (!date) delete next[id];
      else next[id] = date;
      return { ...prev, movieDates: next };
    });
  }, []);

  const setMovieNote = useCallback((id: string, note: string) => {
    const clean = note.slice(0, 1000);
    setState((prev) => {
      const next = { ...prev.movieNotes };
      if (!clean.trim()) delete next[id];
      else next[id] = clean;
      return { ...prev, movieNotes: next };
    });
  }, []);

  const setEpisodeNote = useCallback((ep: number, note: string) => {
    const clean = note.slice(0, 1000);
    setState((prev) => {
      const next = { ...prev.episodeNotes };
      if (!clean.trim()) delete next[ep];
      else next[ep] = clean;
      return { ...prev, episodeNotes: next };
    });
  }, []);

  const setArcNote = useCallback((arcId: string, note: string) => {
    const clean = note.slice(0, 1000);
    setState((prev) => {
      const next = { ...prev.arcNotes };
      if (!clean.trim()) delete next[arcId];
      else next[arcId] = clean;
      return { ...prev, arcNotes: next };
    });
  }, []);

  const updateSettings = useCallback((patch: Partial<TrackerState['settings']>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const markNextEpisodeWatched = useCallback(() => {
    const skip = state.settings.skipFiller;
    let target: number | null = null;
    for (let ep = 1; ep <= TOTAL_EPISODES; ep += 1) {
      if (skip && FILLER_EPISODES.has(ep)) continue;
      if (!state.watchedEpisodes[ep]) {
        target = ep;
        break;
      }
    }
    if (target === null) {
      pushToast('You are caught up on every episode.');
      return null;
    }
    setState((prev) => ({
      ...prev,
      watchedEpisodes: { ...prev.watchedEpisodes, [target as number]: true },
      settings: { ...prev.settings, lastUpdated: new Date().toISOString() },
    }));
    pushToast(`Marked Episode ${target} watched.`);
    return target;
  }, [state.settings.skipFiller, state.watchedEpisodes, pushToast]);

  const exportJSON = useCallback(() => {
    const payload = JSON.stringify(state, null, 2);
    downloadTextFile(`one-piece-log-pose-${new Date().toISOString().slice(0, 10)}.json`, payload, 'application/json');
    pushToast('Exported JSON backup.');
  }, [state, pushToast]);

  const exportCSV = useCallback(() => {
    const rows = ['Type,Number,Title,Arc/Saga,Kind,Watched,Rating,Date,Notes'];
    for (const arc of ARCS) {
      for (let ep = arc.startEp; ep <= arc.endEp; ep += 1) {
        const watched = Boolean(state.watchedEpisodes[ep]);
        const note = state.episodeNotes[ep] || '';
        rows.push(
          [
            csvEscape('Episode'),
            csvEscape(ep),
            csvEscape(`Episode ${ep}`),
            csvEscape(arc.name),
            csvEscape(getEpisodeKind(ep)),
            csvEscape(watched),
            '',
            '',
            csvEscape(note),
          ].join(',')
        );
      }
    }
    for (const m of MOVIES) {
      const watched = Boolean(state.watchedMovies[m.id]);
      const rating = state.movieRatings[m.id] || '';
      const date = state.movieDates[m.id] || '';
      const note = state.movieNotes[m.id] || '';
      rows.push(
        [
          csvEscape(m.format === 'movie' ? 'Movie' : 'Special'),
          csvEscape(m.number),
          csvEscape(m.title),
          csvEscape(m.watchNote),
          csvEscape(m.continuity),
          csvEscape(watched),
          csvEscape(rating),
          csvEscape(date),
          csvEscape(note),
        ].join(',')
      );
    }
    downloadTextFile(`one-piece-watchlist-${new Date().toISOString().slice(0, 10)}.csv`, rows.join('\n'), 'text/csv');
    pushToast('Exported CSV watchlist.');
  }, [state, pushToast]);

  const importJSON = useCallback(
    (jsonText: string): boolean => {
      try {
        if (jsonText.length > 2_000_000) {
          throw new Error('Backup file too large');
        }
        const parsed = safeJsonParse<unknown>(jsonText);
        const sanitized = normalizeState(parsed);
        setState(sanitized);
        pushToast('Backup restored and saved on this device.');
        return true;
      } catch {
        pushToast('Could not verify that JSON backup file.', { tone: 'danger' });
        return false;
      }
    },
    [pushToast]
  );

  const resetAll = useCallback(() => {
    const snapshot = state;
    setState({ ...DEFAULT_STATE, settings: state.settings });
    pushToast('All watch progress cleared.', {
      actionLabel: 'Undo',
      onAction: () => setState(snapshot),
      tone: 'danger',
    });
  }, [state, pushToast]);

  const stats = useMemo(() => {
    const epMins = state.settings.skipIntroOutro ? 20 : 24;
    let totalWatchedAll = 0;
    let canonWatched = 0;
    let mixedWatched = 0;
    let fillerWatched = 0;
    let totalCanon = 0;
    let totalMixed = 0;
    let totalFiller = 0;
    let nextUnwatchedEp: number | null = null;
    let highestWatchedEp = 0;

    for (let ep = 1; ep <= TOTAL_EPISODES; ep += 1) {
      const kind = getEpisodeKind(ep);
      if (kind === 'canon') totalCanon += 1;
      else if (kind === 'mixed') totalMixed += 1;
      else totalFiller += 1;

      const isWatched = Boolean(state.watchedEpisodes[ep]);
      if (isWatched) {
        totalWatchedAll += 1;
        if (ep > highestWatchedEp) highestWatchedEp = ep;
        if (kind === 'canon') canonWatched += 1;
        else if (kind === 'mixed') mixedWatched += 1;
        else fillerWatched += 1;
      } else if (nextUnwatchedEp === null && !(state.settings.skipFiller && kind === 'filler')) {
        nextUnwatchedEp = ep;
      }
    }

    const totalEligible = state.settings.skipFiller ? totalCanon + totalMixed : TOTAL_EPISODES;
    const watchedEligible = state.settings.skipFiller
      ? canonWatched + mixedWatched
      : totalWatchedAll;
    const remainingEligible = Math.max(0, totalEligible - watchedEligible);

    const watchedTheatrical = THEATRICAL_MOVIES.filter((m) => state.watchedMovies[m.id]);
    const watchedAllFilms = MOVIES.filter((m) => state.watchedMovies[m.id]);
    const movieMinsWatched = watchedAllFilms.reduce((acc, m) => acc + m.runtimeMin, 0);
    const movieMinsRemaining = MOVIES.filter((m) => !state.watchedMovies[m.id]).reduce(
      (acc, m) => acc + m.runtimeMin,
      0
    );

    const episodeMinsWatched = totalWatchedAll * epMins;
    const episodeMinsRemaining = remainingEligible * epMins;

    const totalMinsWatched = state.settings.includeMoviesInTime
      ? episodeMinsWatched + movieMinsWatched
      : episodeMinsWatched;
    const totalMinsRemaining = state.settings.includeMoviesInTime
      ? episodeMinsRemaining + movieMinsRemaining
      : episodeMinsRemaining;

    const ratings = Object.values(state.movieRatings).filter((r) => r > 0);
    const avgMovieRating = ratings.length
      ? ratings.reduce((a, b) => a + b, 0) / ratings.length
      : null;

    const arcProgress = ARCS.map((arc) => {
      const skip = state.settings.skipFiller && arc.category !== 'filler';
      let done = 0;
      let total = 0;
      let allDone = 0;
      const allTotal = arc.endEp - arc.startEp + 1;
      for (let ep = arc.startEp; ep <= arc.endEp; ep += 1) {
        if (state.watchedEpisodes[ep]) allDone += 1;
        if (skip && FILLER_EPISODES.has(ep)) continue;
        total += 1;
        if (state.watchedEpisodes[ep]) done += 1;
      }
      return { arc, done, total, allDone, allTotal, completed: total > 0 && done === total };
    });

    const completedArcs = arcProgress.filter((a) => a.completed && a.arc.category !== 'filler').length;
    const totalCanonArcs = ARCS.filter((a) => a.category !== 'filler').length;

    const sagaProgress = SAGAS.map((saga) => {
      let done = 0;
      let total = 0;
      for (let ep = saga.startEp; ep <= saga.endEp; ep += 1) {
        if (state.settings.skipFiller && FILLER_EPISODES.has(ep)) continue;
        total += 1;
        if (state.watchedEpisodes[ep]) done += 1;
      }
      const filmsInSaga = MOVIES.filter((m) => m.sagaId === saga.id && m.format === 'movie');
      const filmsDone = filmsInSaga.filter((m) => state.watchedMovies[m.id]).length;
      return { saga, done, total, filmsTotal: filmsInSaga.length, filmsDone };
    });

    const nextArc =
      nextUnwatchedEp !== null
        ? ARCS.find((a) => nextUnwatchedEp! >= a.startEp && nextUnwatchedEp! <= a.endEp) || ARCS[0]
        : null;

    const upcomingMovies = MOVIES.filter(
      (m) =>
        m.format === 'movie' &&
        !state.watchedMovies[m.id] &&
        m.watchAfterEp >= Math.max(0, highestWatchedEp - 25)
    ).slice(0, 3);

    const daysToFinish = remainingEligible / Math.max(1, state.settings.episodesPerDay);
    const spoilerSafeEpCeiling = nextArc ? nextArc.endEp : TOTAL_EPISODES;
    const epTitleCeiling = Math.max(1, highestWatchedEp + 1);
    const revealSpoilers = Boolean(state.settings.revealSpoilers);

    return {
      totalWatchedAll,
      canonWatched,
      mixedWatched,
      fillerWatched,
      totalCanon,
      totalMixed,
      totalFiller,
      totalEligible,
      watchedEligible,
      remainingEligible,
      nextUnwatchedEp,
      nextArc,
      highestWatchedEp,
      spoilerSafeEpCeiling,
      epTitleCeiling,
      revealSpoilers,
      watchedTheatricalCount: watchedTheatrical.length,
      totalTheatricalCount: THEATRICAL_MOVIES.length,
      watchedAllFilmsCount: watchedAllFilms.length,
      totalAllFilmsCount: MOVIES.length,
      movieMinsWatched,
      episodeMinsWatched,
      totalMinsWatched,
      totalMinsRemaining,
      avgMovieRating,
      completedArcs,
      totalCanonArcs,
      arcProgress,
      sagaProgress,
      upcomingMovies,
      daysToFinish,
      favoriteEpCount: Object.keys(state.favoriteEpisodes).length,
      favoriteMovieCount: Object.keys(state.favoriteMovies).length,
    };
  }, [state]);

  return {
    state,
    stats,
    syncStatus,
    toasts,
    dismissToast,
    pushToast,
    toggleEpisode,
    setEpisodeRange,
    markUpToEpisode,
    toggleArcWatched,
    toggleMovieWatched,
    toggleFavoriteEpisode,
    toggleFavoriteMovie,
    setMovieRating,
    setMovieDate,
    setMovieNote,
    setEpisodeNote,
    setArcNote,
    updateSettings,
    markNextEpisodeWatched,
    exportJSON,
    exportCSV,
    importJSON,
    resetAll,
  };
}
