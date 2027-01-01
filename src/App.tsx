import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Clapperboard,
  Compass,
  FastForward,
  Home,
  ListChecks,
  Loader2,
  LogOut,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { ArcDrawer } from './components/ArcDrawer';
import { Button, Separator, Switch } from './components/core-ui';
import { LogPoseMark } from './components/icons/BrandMark';
import { JumpSettingsDialog } from './components/JumpSettingsDialog';
import { LoginView } from './components/LoginView';
import { MovieDrawer } from './components/MovieDrawer';
import { WallpaperBackdrop } from './components/WallpaperBackdrop';
import { useAuth } from './store/useAuth';
import { useTracker } from './store/useTracker';
import type { ArcDef, MovieDef, NavTab } from './types';
import { formatPercent } from './utils/format';
import { EpisodesView } from './views/EpisodesView';
import { MoviesView } from './views/MoviesView';
import { OverviewView } from './views/OverviewView';
import { TimelineView } from './views/TimelineView';

interface TrackerShellProps {
  userId: string;
  username: string;
  vaultKey: CryptoKey;
  onSignOut: () => void;
}

const TrackerShell: React.FC<TrackerShellProps> = ({
  userId,
  username,
  vaultKey,
  onSignOut,
}) => {
  const {
    state,
    stats,
    syncStatus,
    toasts,
    dismissToast,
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
  } = useTracker(userId, vaultKey);

  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [selectedArc, setSelectedArc] = useState<ArcDef | null>(null);
  const [selectedMovie, setSelectedMovie] = useState<MovieDef | null>(null);
  const [jumpOpen, setJumpOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inField =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');
      if (inField) return;
      if (e.key === '/') {
        e.preventDefault();
        setActiveTab('episodes');
        window.setTimeout(() => searchInputRef.current?.focus(), 60);
      } else if (e.key === 'n' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        markNextEpisodeWatched();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [markNextEpisodeWatched]);

  const handleNavigate = (tab: NavTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: { id: NavTab; label: string; shortLabel: string; icon: React.ReactNode; meta?: string }[] = [
    {
      id: 'overview',
      label: 'Home',
      shortLabel: 'Home',
      icon: <Home className="h-4 w-4 shrink-0" />,
    },
    {
      id: 'episodes',
      label: 'Arcs & Episodes',
      shortLabel: 'Arcs',
      icon: <ListChecks className="h-4 w-4 shrink-0" />,
      meta: `${stats.watchedEligible}/${stats.totalEligible}`,
    },
    {
      id: 'movies',
      label: 'Movies',
      shortLabel: 'Movies',
      icon: <Clapperboard className="h-4 w-4 shrink-0" />,
      meta: `${stats.watchedTheatricalCount}/${stats.totalTheatricalCount}`,
    },
    {
      id: 'timeline',
      label: 'Watch Order',
      shortLabel: 'Order',
      icon: <Compass className="h-4 w-4 shrink-0" />,
    },
  ];

  const overallPct = formatPercent(stats.watchedEligible, stats.totalEligible);
  const toggleRevealSpoilers = () =>
    updateSettings({ revealSpoilers: !state.settings.revealSpoilers });

  return (
    <div
      className="relative min-h-screen flex flex-col lg:flex-row font-gellix"
      style={{ backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)' }}
    >
      {/* Shared One Piece island wallpaper with soft 10% blur */}
      <WallpaperBackdrop />

      {/* Clean Permanent Dark Glass Sidebar */}
      <aside
        className="relative z-20 hidden lg:flex lg:w-[244px] lg:shrink-0 lg:flex-col lg:sticky lg:top-0 lg:h-screen border-r px-4 py-6 lp-glass"
        style={{ backgroundColor: 'var(--bg-sidebar)', borderColor: 'var(--border-default)' }}
      >
        <button
          type="button"
          onClick={() => handleNavigate('overview')}
          className="flex items-center gap-3 px-2 py-1 text-left cursor-pointer"
        >
          <LogPoseMark size={26} />
          <div>
            <p className="font-nautical text-base font-bold leading-tight tracking-wide" style={{ color: 'var(--text-primary)' }}>
              Log Pose
            </p>
            <p className="text-[10px] uppercase tracking-widest" style={{ color: 'var(--op-gold-bright)' }}>
              Spoiler-Free Log
            </p>
          </div>
        </button>

        <div
          className="mt-6 rounded-xl border p-3.5 space-y-2 backdrop-blur-md"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-default)' }}
        >
          <div className="flex items-center justify-between text-xs">
            <span style={{ color: 'var(--text-muted)' }}>Voyage</span>
            <span className="font-bold tabular-nums" style={{ color: 'var(--op-gold-bright)' }}>{overallPct}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(186, 224, 255, 0.14)' }}>
            <div
              className={`h-full rounded-full transition-all duration-500 ${overallPct > 0 ? 'lp-progress-shimmer' : ''}`}
              style={{
                width: `${overallPct}%`,
                background: 'linear-gradient(90deg, var(--op-gold-deep) 0%, var(--op-gold) 45%, var(--op-gold-bright) 100%)',
              }}
            />
          </div>
          <p className="text-[10px] tabular-nums" style={{ color: 'var(--text-muted)' }}>
            {stats.watchedEligible} eps · {stats.watchedTheatricalCount} movies
          </p>
        </div>

        <nav className="mt-6 flex-1 space-y-1" aria-label="Primary navigation">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                style={{
                  backgroundColor: active ? 'var(--bg-accent-soft)' : 'transparent',
                  color: active ? 'var(--op-gold-bright)' : 'var(--text-secondary)',
                  borderColor: active ? 'var(--op-border-gold)' : 'transparent',
                  boxShadow: active ? '0 6px 18px rgba(244, 200, 97, 0.12)' : 'none',
                }}
                className="w-full flex items-center gap-3 h-10 px-3 rounded-xl border type-text-s font-medium cursor-pointer transition-all duration-200 hover:bg-[var(--bg-hover)] hover:translate-x-0.5 active:scale-[0.98]"
              >
                {item.icon}
                <span className="flex-1 text-left">{item.label}</span>
                {item.meta && (
                  <span className="text-[10px] tabular-nums opacity-75">{item.meta}</span>
                )}
              </button>
            );
          })}
        </nav>

        <Separator className="my-4" />

        <div className="space-y-3">
          <div className="px-1">
            <Switch
              checked={state.settings.skipFiller}
              onChange={(checked) => updateSettings({ skipFiller: checked })}
              label="Skip pure filler"
            />
          </div>
          <Button variant="secondary" className="w-full justify-start" onClick={() => setJumpOpen(true)}>
            <FastForward className="h-4 w-4" />
            Jump & Backup
          </Button>
          <div
            className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-default)' }}
          >
            <span className="inline-flex items-center gap-2 min-w-0 text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
              <User className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--op-gold-bright)' }} />
              <span className="truncate">{username}</span>
            </span>
            <div className="flex items-center gap-1 shrink-0">
              <span
                title={
                  syncStatus === 'saved'
                    ? 'Saved encrypted on this device'
                    : syncStatus === 'saving'
                      ? 'Encrypting and saving...'
                      : syncStatus === 'error'
                        ? 'Local save error'
                        : 'Unlocking local save...'
                }
                style={{ color: syncStatus === 'error' ? 'var(--amp-red)' : 'var(--op-gold-bright)' }}
              >
                {syncStatus === 'saving' || syncStatus === 'loading' ? (
                  <Loader2 className="h-3.5 w-3.5 amp-spin" />
                ) : syncStatus === 'error' ? (
                  <AlertTriangle className="h-3.5 w-3.5" />
                ) : (
                  <ShieldCheck className="h-3.5 w-3.5" />
                )}
              </span>
              <button
                type="button"
                onClick={onSignOut}
                title="Sign out"
                aria-label="Sign out"
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] cursor-pointer hover:bg-[var(--bg-hover)]"
                style={{ color: 'var(--text-muted)' }}
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Clean Mobile Header */}
      <header
        className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 h-14 border-b lp-glass"
        style={{ backgroundColor: 'var(--bg-sidebar)', borderColor: 'var(--border-default)' }}
      >
        <button type="button" onClick={() => handleNavigate('overview')} className="flex items-center gap-2 cursor-pointer">
          <LogPoseMark size={22} />
          <span className="font-nautical text-sm font-bold">Log Pose</span>
        </button>
        <div className="flex items-center gap-1.5">
          <Button variant="secondary" size="small" onClick={() => setJumpOpen(true)}>
            <FastForward className="h-3.5 w-3.5" />
            Jump
          </Button>
          <Button variant="tertiary-alt" size="small" iconOnly aria-label="Sign out" onClick={onSignOut}>
            <LogOut className="h-3.5 w-3.5" />
          </Button>
        </div>
      </header>

      {/* Main Dark Content floating over moonlit ocean */}
      <main className="relative z-10 flex-1 min-w-0 px-4 sm:px-6 lg:px-10 py-6 lg:py-8 pb-24 lg:pb-12 max-w-[1320px] mx-auto w-full">
        {activeTab === 'overview' && (
          <OverviewView
            state={state}
            stats={stats}
            onMarkNextEpisode={markNextEpisodeWatched}
            onOpenArc={(arc) => setSelectedArc(arc)}
            onOpenMovie={(movie) => setSelectedMovie(movie)}
            onToggleMovie={toggleMovieWatched}
            onNavigate={handleNavigate}
            onOpenJumpDialog={() => setJumpOpen(true)}
          />
        )}

        {activeTab === 'episodes' && (
          <EpisodesView
            state={state}
            spoilerSafeEpCeiling={stats.spoilerSafeEpCeiling}
            epTitleCeiling={stats.epTitleCeiling}
            revealSpoilers={stats.revealSpoilers}
            onToggleRevealSpoilers={toggleRevealSpoilers}
            onOpenArc={(arc) => setSelectedArc(arc)}
            onOpenMovie={(movie) => setSelectedMovie(movie)}
            onToggleArc={toggleArcWatched}
            onToggleEpisode={toggleEpisode}
            searchInputRef={searchInputRef}
          />
        )}

        {activeTab === 'movies' && (
          <MoviesView
            state={state}
            spoilerSafeEpCeiling={stats.spoilerSafeEpCeiling}
            revealSpoilers={stats.revealSpoilers}
            onToggleRevealSpoilers={toggleRevealSpoilers}
            onOpenMovie={(movie) => setSelectedMovie(movie)}
            onToggleMovie={toggleMovieWatched}
          />
        )}

        {activeTab === 'timeline' && (
          <TimelineView
            state={state}
            spoilerSafeEpCeiling={stats.spoilerSafeEpCeiling}
            revealSpoilers={stats.revealSpoilers}
            onToggleRevealSpoilers={toggleRevealSpoilers}
            onOpenArc={(arc) => setSelectedArc(arc)}
            onOpenMovie={(movie) => setSelectedMovie(movie)}
            onToggleArc={toggleArcWatched}
            onToggleMovie={toggleMovieWatched}
          />
        )}
      </main>

      {/* Mobile Bottom Nav */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around h-16 border-t px-1 lp-glass"
        style={{ backgroundColor: 'var(--bg-sidebar)', borderColor: 'var(--border-default)' }}
      >
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              style={{ color: active ? 'var(--op-gold-bright)' : 'var(--text-muted)' }}
              className="flex flex-col items-center justify-center gap-1 flex-1 h-full cursor-pointer"
            >
              {item.icon}
              <span className="text-[10px] font-medium">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Drawers & Dialogs */}
      <ArcDrawer
        arc={selectedArc}
        onClose={() => setSelectedArc(null)}
        onSelectArc={(arc) => {
          if (stats.revealSpoilers || arc.startEp <= stats.spoilerSafeEpCeiling) {
            setSelectedArc(arc);
          }
        }}
        onOpenMovie={(movie) => setSelectedMovie(movie)}
        state={state}
        epTitleCeiling={stats.epTitleCeiling}
        spoilerSafeEpCeiling={stats.spoilerSafeEpCeiling}
        revealSpoilers={stats.revealSpoilers}
        onToggleEpisode={toggleEpisode}
        onSetRange={setEpisodeRange}
        onToggleArc={toggleArcWatched}
        onToggleMovie={toggleMovieWatched}
        onToggleFavoriteEp={toggleFavoriteEpisode}
        onSetEpNote={setEpisodeNote}
        onSetArcNote={setArcNote}
      />

      <MovieDrawer
        movie={selectedMovie}
        onClose={() => setSelectedMovie(null)}
        onOpenArc={(arc) => setSelectedArc(arc)}
        state={state}
        onToggleWatched={toggleMovieWatched}
        onToggleFavorite={toggleFavoriteMovie}
        onSetRating={setMovieRating}
        onSetDate={setMovieDate}
        onSetNote={setMovieNote}
        onMarkPrologue={(start, end, label) => setEpisodeRange(start, end, true, { label })}
      />

      <JumpSettingsDialog
        open={jumpOpen}
        onClose={() => setJumpOpen(false)}
        defaultSkipFiller={state.settings.skipFiller}
        currentHighestEp={stats.highestWatchedEp}
        onMarkUpTo={markUpToEpisode}
        onExportJSON={exportJSON}
        onExportCSV={exportCSV}
        onImportJSON={importJSON}
        onResetAll={resetAll}
      />

      {toasts.length > 0 && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-50 flex flex-col gap-2 max-w-sm" aria-live="polite">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              style={{
                backgroundColor: toast.tone === 'danger' ? 'var(--amp-red)' : 'var(--op-navy-glass)',
                border: '1px solid var(--op-border-gold)',
                color: 'var(--amp-white)',
                boxShadow: 'var(--shadow-md)',
              }}
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm backdrop-blur-md amp-animate-in"
            >
              <span className="flex-1">{toast.message}</span>
              {toast.onAction && toast.actionLabel && (
                <button
                  type="button"
                  onClick={() => {
                    toast.onAction?.();
                    dismissToast(toast.id);
                  }}
                  style={{ color: 'var(--op-gold-bright)' }}
                  className="text-sm font-semibold cursor-pointer hover:underline"
                >
                  {toast.actionLabel}
                </button>
              )}
              <button type="button" onClick={() => dismissToast(toast.id)} aria-label="Dismiss" className="opacity-70 hover:opacity-100 cursor-pointer">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export function App() {
  const { session, initializing, register, signIn, signOut } = useAuth();

  if (initializing) {
    return (
      <div
        className="min-h-screen w-full flex items-center justify-center font-gellix"
        style={{ backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)' }}
      >
        <div className="flex flex-col items-center gap-3">
          <LogPoseMark size={44} />
          <Loader2 className="h-5 w-5 amp-spin" style={{ color: 'var(--op-gold-bright)' }} />
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <LoginView
        onSignIn={signIn}
        onRegister={register}
      />
    );
  }

  return (
      <TrackerShell
        key={session.userId}
        userId={session.userId}
        username={session.displayLabel}
        vaultKey={session.vaultKey}
        onSignOut={signOut}
      />
  );
}

export default App;
