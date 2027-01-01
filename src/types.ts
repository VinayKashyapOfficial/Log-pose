export type EpisodeKind = 'canon' | 'mixed' | 'filler';

export type SagaId =
  | 'east-blue'
  | 'arabasta'
  | 'sky-island'
  | 'water-7'
  | 'thriller-bark'
  | 'summit-war'
  | 'fish-man-island'
  | 'dressrosa'
  | 'whole-cake-island'
  | 'wano-country'
  | 'final-saga';

export type ArcIconId =
  | 'romance-dawn'
  | 'orange-town'
  | 'syrup-village'
  | 'baratie'
  | 'arlong-park'
  | 'buggy-chronicles'
  | 'loguetown'
  | 'warship-island'
  | 'reverse-mountain'
  | 'whisky-peak'
  | 'koby-meppo'
  | 'little-garden'
  | 'drum-island'
  | 'arabasta'
  | 'post-arabasta'
  | 'goat-island'
  | 'ruluka-island'
  | 'jaya'
  | 'skypiea'
  | 'g8-fortress'
  | 'long-ring'
  | 'oceans-dream'
  | 'foxy-return'
  | 'water-7'
  | 'enies-lobby'
  | 'post-enies-lobby'
  | 'ice-hunter'
  | 'thriller-bark'
  | 'spa-island'
  | 'sabaody'
  | 'boss-luffy'
  | 'amazon-lily'
  | 'impel-down'
  | 'marineford'
  | 'post-war'
  | 'return-sabaody'
  | 'fish-man-island'
  | 'zs-ambition'
  | 'punk-hazard'
  | 'caesar-retrieval'
  | 'dressrosa'
  | 'silver-mine'
  | 'zou'
  | 'marine-rookie'
  | 'whole-cake'
  | 'levely'
  | 'wano'
  | 'egghead'
  | 'elbaph';

export type MovieIconId =
  | 'movie-1'
  | 'movie-2'
  | 'movie-3'
  | 'movie-4'
  | 'movie-5'
  | 'movie-6'
  | 'movie-7'
  | 'movie-8'
  | 'movie-9'
  | 'movie-10'
  | 'movie-11'
  | 'movie-12'
  | 'movie-13'
  | 'movie-14'
  | 'movie-15'
  | 'special-nami'
  | 'special-merry'
  | 'special-3d2y'
  | 'special-sabo'
  | 'special-nebulandia'
  | 'special-heart-of-gold'
  | 'special-east-blue'
  | 'special-skypiea'
  | 'special-fan-letter';

export interface SagaDef {
  id: SagaId;
  order: number;
  name: string;
  tagline: string;
  part: 'Pre-Timeskip' | 'Post-Timeskip';
  startEp: number;
  endEp: number;
}

export interface ArcDef {
  id: ArcIconId;
  sagaId: SagaId;
  order: number;
  name: string;
  shortName: string;
  startEp: number;
  endEp: number;
  category: EpisodeKind;
  releaseSpan: string;
  summary: string;
  highlight?: string;
  isOngoing?: boolean;
  fanFavoriteFiller?: boolean;
  tieInMovieId?: string;
}

export type FilmFormat = 'movie' | 'special';
export type FilmContinuity = 'non-canon' | 'recap' | 'semi-canon' | 'tie-in';

export interface MovieDef {
  id: MovieIconId;
  number: number;
  format: FilmFormat;
  title: string;
  shortTitle: string;
  year: number;
  runtimeMin: number;
  watchAfterEp: number;
  watchNote: string;
  continuity: FilmContinuity;
  odaInvolved?: boolean;
  mustWatch?: boolean;
  summary: string;
  sagaId: SagaId;
  prologueRange?: [number, number];
}

export interface TrackerState {
  version: number;
  watchedEpisodes: Record<number, true>;
  watchedMovies: Record<string, true>;
  favoriteEpisodes: Record<number, true>;
  favoriteMovies: Record<string, true>;
  movieRatings: Record<string, number>;
  movieDates: Record<string, string>;
  movieNotes: Record<string, string>;
  episodeNotes: Record<number, string>;
  arcNotes: Record<string, string>;
  settings: {
    skipFiller: boolean;
    includeMoviesInTime: boolean;
    skipIntroOutro: boolean;
    episodesPerDay: number;
    theme: 'light' | 'dark';
    revealSpoilers?: boolean;
    lastUpdated?: string;
  };
}

export type NavTab = 'overview' | 'episodes' | 'movies' | 'timeline' | 'insights';

export interface ToastItem {
  id: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: 'default' | 'danger';
}
