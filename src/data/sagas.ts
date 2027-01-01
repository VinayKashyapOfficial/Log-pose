import type { SagaDef } from '../types';
import latestEpisodes from './latestEpisodes.json';

const BASE_TOTAL_EPISODES = 1180;
export const TOTAL_EPISODES = Math.max(
  BASE_TOTAL_EPISODES,
  typeof latestEpisodes.totalEpisodes === 'number' && Number.isFinite(latestEpisodes.totalEpisodes)
    ? Math.floor(latestEpisodes.totalEpisodes)
    : BASE_TOTAL_EPISODES
);

export const EPISODE_DATA_UPDATED_AT = latestEpisodes.updatedAt;

export const SAGAS: SagaDef[] = [
  {
    id: 'east-blue',
    order: 1,
    name: 'East Blue',
    tagline: 'Luffy leaves Foosha Village and gathers the first five Straw Hats.',
    part: 'Pre-Timeskip',
    startEp: 1,
    endEp: 61,
  },
  {
    id: 'arabasta',
    order: 2,
    name: 'Arabasta',
    tagline: 'The crew enters the Grand Line and fights to save a desert kingdom.',
    part: 'Pre-Timeskip',
    startEp: 62,
    endEp: 143,
  },
  {
    id: 'sky-island',
    order: 3,
    name: 'Sky Island',
    tagline: 'Ride the Knock Up Stream to a lost golden city above the clouds.',
    part: 'Pre-Timeskip',
    startEp: 144,
    endEp: 206,
  },
  {
    id: 'water-7',
    order: 4,
    name: 'Water 7',
    tagline: 'Betrayal, shipwrights, and a stand at the Gates of Justice.',
    part: 'Pre-Timeskip',
    startEp: 207,
    endEp: 325,
  },
  {
    id: 'thriller-bark',
    order: 5,
    name: 'Thriller Bark',
    tagline: 'A ghost ship in the Florian Triangle and a new musician joins.',
    part: 'Pre-Timeskip',
    startEp: 326,
    endEp: 384,
  },
  {
    id: 'summit-war',
    order: 6,
    name: 'Summit War',
    tagline: 'The crew splits apart as Luffy storms Marineford for his brother.',
    part: 'Pre-Timeskip',
    startEp: 385,
    endEp: 516,
  },
  {
    id: 'fish-man-island',
    order: 7,
    name: 'Fish-Man Island',
    tagline: 'Reunited after two years, the Straw Hats dive beneath the Red Line.',
    part: 'Post-Timeskip',
    startEp: 517,
    endEp: 574,
  },
  {
    id: 'dressrosa',
    order: 8,
    name: 'Dressrosa',
    tagline: 'A pirate alliance takes on Doflamingo and the underworld broker network.',
    part: 'Post-Timeskip',
    startEp: 575,
    endEp: 746,
  },
  {
    id: 'whole-cake-island',
    order: 9,
    name: 'Whole Cake Island',
    tagline: 'Infiltrate Big Mom’s territory to bring Sanji back to the ship.',
    part: 'Post-Timeskip',
    startEp: 747,
    endEp: 889,
  },
  {
    id: 'wano-country',
    order: 10,
    name: 'Wano Country',
    tagline: 'Twenty years of waiting ends in a raid on Onigashima against two Emperors.',
    part: 'Post-Timeskip',
    startEp: 890,
    endEp: 1085,
  },
  {
    id: 'final-saga',
    order: 11,
    name: 'Final Saga',
    tagline: 'Secrets of the Void Century surface from Egghead to the giants of Elbaph.',
    part: 'Post-Timeskip',
    startEp: 1086,
    endEp: TOTAL_EPISODES,
  },
];
