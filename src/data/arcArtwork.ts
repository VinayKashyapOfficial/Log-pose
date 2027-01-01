import type { ArcIconId } from '../types';

const BASE = import.meta.env.BASE_URL || './';
const withBase = (relPath: string): string => `${BASE}${relPath.replace(/^\/+/, '')}`;

/**
 * Uncharted sea backdrop shown for spoiler-locked future arcs.
 */
export const UNCHARTED_ART_PATH = withBase('art/arcs/uncharted.svg');

/**
 * Central artwork registry mapping every ArcIconId (49 total) to either an
 * existing AI-painted JPEG (13) or a bespoke atmospheric painterly SVG (36).
 * Uses import.meta.env.BASE_URL so assets load cleanly on GitHub Pages subpaths.
 */
const ARC_ART_RELATIVE: Record<ArcIconId, string> = {
  // East Blue Saga
  'romance-dawn': 'art/east-blue.jpg',
  'orange-town': 'art/orange-town.jpg',
  'syrup-village': 'art/arcs/syrup-village.svg',
  'baratie': 'art/arcs/baratie.svg',
  'arlong-park': 'art/arcs/arlong-park.svg',
  'buggy-chronicles': 'art/arcs/buggy-chronicles.svg',
  'loguetown': 'art/arcs/loguetown.svg',
  'warship-island': 'art/arcs/warship-island.svg',

  // Arabasta Saga
  'reverse-mountain': 'art/arcs/reverse-mountain.svg',
  'whisky-peak': 'art/arcs/whisky-peak.svg',
  'koby-meppo': 'art/arcs/koby-meppo.svg',
  'little-garden': 'art/arcs/little-garden.svg',
  'drum-island': 'art/arcs/drum-island.svg',
  'arabasta': 'art/arabasta.jpg',
  'post-arabasta': 'art/arcs/post-arabasta.svg',
  'goat-island': 'art/arcs/goat-island.svg',
  'ruluka-island': 'art/arcs/ruluka-island.svg',

  // Sky Island Saga
  'jaya': 'art/arcs/jaya.svg',
  'skypiea': 'art/sky-island.jpg',
  'g8-fortress': 'art/arcs/g8-fortress.svg',

  // Water 7 Saga
  'long-ring': 'art/arcs/long-ring.svg',
  'oceans-dream': 'art/arcs/oceans-dream.svg',
  'foxy-return': 'art/arcs/foxy-return.svg',
  'water-7': 'art/water-7.jpg',
  'enies-lobby': 'art/arcs/enies-lobby.svg',
  'post-enies-lobby': 'art/arcs/post-enies-lobby.svg',

  // Thriller Bark Saga
  'ice-hunter': 'art/arcs/ice-hunter.svg',
  'thriller-bark': 'art/thriller-bark.jpg',
  'spa-island': 'art/arcs/spa-island.svg',

  // Summit War Saga
  'sabaody': 'art/arcs/sabaody.svg',
  'boss-luffy': 'art/arcs/boss-luffy.svg',
  'amazon-lily': 'art/arcs/amazon-lily.svg',
  'impel-down': 'art/arcs/impel-down.svg',
  'marineford': 'art/summit-war.jpg',
  'post-war': 'art/arcs/post-war.svg',

  // Fish-Man Island Saga
  'return-sabaody': 'art/arcs/return-sabaody.svg',
  'fish-man-island': 'art/fish-man-island.jpg',

  // Dressrosa Saga
  'zs-ambition': 'art/arcs/zs-ambition.svg',
  'punk-hazard': 'art/arcs/punk-hazard.svg',
  'caesar-retrieval': 'art/arcs/caesar-retrieval.svg',
  'dressrosa': 'art/dressrosa.jpg',

  // Whole Cake Island Saga
  'silver-mine': 'art/arcs/silver-mine.svg',
  'zou': 'art/arcs/zou.svg',
  'marine-rookie': 'art/arcs/marine-rookie.svg',
  'whole-cake': 'art/whole-cake-island.jpg',
  'levely': 'art/arcs/levely.svg',

  // Wano Country Saga
  'wano': 'art/wano-country.jpg',

  // Final Saga
  'egghead': 'art/egghead.jpg',
  'elbaph': 'art/elbaph.jpg',
};

export const ARC_ART_PATHS: Record<ArcIconId, string> = Object.fromEntries(
  Object.entries(ARC_ART_RELATIVE).map(([k, v]) => [k, withBase(v)])
) as Record<ArcIconId, string>;

export function getArcArt(arcId: ArcIconId, unlocked: boolean): string {
  if (!unlocked) return UNCHARTED_ART_PATH;
  return ARC_ART_PATHS[arcId] ?? UNCHARTED_ART_PATH;
}
