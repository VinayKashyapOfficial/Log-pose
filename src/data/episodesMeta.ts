import type { EpisodeKind } from '../types';
import latestEpisodes from './latestEpisodes.json';

/**
 * Pure filler & recap episodes verified against Anime Filler List.
 */
export const FILLER_EPISODES = new Set<number>([
  // Warship Island (54-60; 61 is mixed)
  54, 55, 56, 57, 58, 59, 60,
  // Arabasta filler
  98, 99, 102,
  // Post-Arabasta, Goat Island, Ruluka Island
  131, 132, 133, 134, 135,
  136, 137, 138,
  139, 140, 141, 142, 143,
  // G-8 Fortress
  196, 197, 198, 199, 200, 201, 202, 203, 204, 205, 206,
  // Ocean's Dream + Foxy's Return
  220, 221, 222, 223, 224, 225,
  // Enies Lobby Recaps & Boss Luffy Specials
  279, 280, 281, 282, 283,
  291, 292, 303,
  // Post-Enies Lobby filler
  317, 318, 319,
  // Ice Hunter
  326, 327, 328, 329, 330, 331, 332, 333, 334, 335, 336,
  // Spa Island
  382, 383, 384,
  // Boss Luffy Historical Specials
  406, 407,
  // Little East Blue (Strong World tie-in)
  426, 427, 428, 429,
  // Marineford Recaps
  457, 458,
  // Toriko Crossover 1 & 2
  492, 542,
  // Z's Ambition (Film Z tie-in)
  575, 576, 577, 578,
  // Toriko x One Piece x DBZ Crossover
  590,
  // Caesar Retrieval
  626, 627,
  // Silver Mine (Film Gold tie-in)
  747, 748, 749, 750,
  // Zou filler
  775,
  // Marine Rookie
  780, 781, 782,
  // Wano tie-in fillers (Cidre Guild / Romance Dawn / Uta's Past)
  895, 896, 907, 1029, 1030,
  ...(Array.isArray(latestEpisodes.extraFillerEpisodes)
    ? (latestEpisodes.extraFillerEpisodes as unknown[]).filter(
        (n): n is number => typeof n === 'number' && Number.isInteger(n)
      )
    : []),
]);

/**
 * Mixed canon/filler episodes (contain manga canon alongside anime additions — keep by default).
 */
export const MIXED_EPISODES = new Set<number>([
  45, 46, 47,
  61,
  68, 69,
  101,
  226,
  354,
  421,
  489,
  520,
  574,
  625, 628,
  633, 653, 657, 679, 690, 731, 738,
  751, 777, 778,
]);

/**
 * Curated iconic & milestone episode titles across every saga.
 */
export const MILESTONE_EPISODES: Record<number, string> = {
  1: "I'm Luffy! The Man Who's Gonna Be King of the Pirates!",
  2: 'Enter the Great Swordsman! Pirate Hunter Roronoa Zoro!',
  4: "Luffy's Past! Enter Red-Haired Shanks!",
  17: 'Angry Explosion! Kuro vs. Luffy! How It Ends!',
  19: "The Three-Sword Style's Past! Zoro and Kuina's Vow!",
  24: 'Hawk-Eye Mihawk! The Great Swordsman Zoro Falls at Sea!',
  30: 'Set Sail! The Seafaring Cook Sets Off with Luffy!',
  37: 'Luffy Rises! Result of the Broken Promise!',
  44: 'Setting Out with a Smile! Farewell, Hometown Cocoyasi Village!',
  45: 'Bounty! Straw Hat Luffy Becomes Famous!',
  52: "Buggy's Revenge! The Man Who Smiles on the Execution Platform!",
  53: 'The Legend Has Started! Head for the Grand Line!',
  62: 'The First Line of Defense? The Giant Whale Laboon Appears!',
  65: 'Explosion! The Three Swords Style! Zoro vs. Baroque Works!',
  86: "Hiriluk's Cherry Blossoms and the Will That Gets Carried On!",
  91: 'Goodbye Drum Island! I’m Going Out to Sea!',
  119: 'Secret of Powerful Swordplay! Ability to Cut Steel and the Rhythm Things Have!',
  126: 'I Will Surpass You! Rain Falls in Alabasta!',
  129: "It All Started on That Day! Vivi Tells the Story of Her Adventure!",
  130: 'Scent of Danger! A Sudden Departure',
  147: 'Distinguished Pirates! A Man Who Talks of Dreams and the King of Undersea Search!',
  151: '100 Million Man! World’s Greatest Power and Pirate Blackbeard!',
  153: 'Set Sail! The Sea of Clouds and the Heaven’s Gate!',
  182: 'They Finally Clash! Pirate Luffy vs. God Enel!',
  192: 'Miracle on Skypiea! The Love Song Heard in the Clouds!',
  193: 'The Battle Ends! Proud Fantasia Echoes Far!',
  196: 'A State of Emergency Is Issued! A Notorious Pirate Ship Has Infiltrated!',
  207: 'Great Adventure at Long Ring Long Land!',
  227: 'Navy Headquarters Admiral Aokiji! The Ferocious Power of an Ultimate Logia!',
  236: 'Luffy vs. Usopp! Collision of Two Men’s Pride!',
  245: 'Come Back, Robin! The Showdown with CP9!',
  272: 'Almost to Luffy! Gather at the Courthouse Plaza!',
  278: 'Say You Want to Live! We Are Your Friends!',
  304: "If I Can't Win, I Can't Protect Anyone! Gear Third Activates!",
  309: 'Fists Full of Emotion! Luffy Unleashes Gatling with All His Might!',
  312: 'Snow Falls Over the Parting Sea!',
  314: 'The Strongest Family? Unlikely News',
  325: 'The Most Heinous Power! Darkness Attacks on Banaro Island!',
  337: 'Plunging into the Demon Sea! The Mysterious Skeleton Floating in the Fog!',
  377: "The Pain of My Crewmates Is My Pain! Zoro's Desperate Fight!",
  380: "Binks' Booze! The Song That Connects the Past with the Present!",
  396: 'The Fist Explodes! Destroy the Auction!',
  405: 'Shattered Plans! The Final Day on Sabaody!',
  415: 'Hancock’s Confession! The Sisters’ Abhorrent Past!',
  441: 'Luffy Back in Action! Ivankov’s Escape Plan Begins!',
  451: 'Come, Final Miracle! Break Through the Gate of Justice!',
  474: 'Execution Order Issued! Break Through the Encircling Wall!',
  483: 'Looking for the Answer! Battlefield Climax',
  485: 'Ending the Matter! Whitebeard vs. The Blackbeard Pirates!',
  489: 'The War of the Best Reaches Its End',
  504: 'To Live Up to the Promise! Departures of Their Own!',
  516: "Luffy's Training Begins! To the Place We Promised in 2 Years!",
  517: 'The Beginning of The New Chapter! The Straw Hat Crew Reunited!',
  521: 'The Battle Is On! Show Them What You Got From Training!',
  547: 'Back to the Present! Hody Makes a Move!',
  568: 'To the Future! The Path to the Sun!',
  574: 'To the New World! Eyes on the Greatest Sea!',
  616: 'A Surprising Outcome! White Chase vs. Vergo!',
  629: 'Startling! The Big News Shakes Up the New World!',
  663: 'Luffy Astonished! An Unbelievable Reunion!',
  679: 'A Masked Fighter Dashing onto the Scene',
  726: "Luffy's Trump Card! A New Level of Power!",
  733: 'Attack on a Celestial! Luffy’s King Kong Gun of Anger!',
  745: "Sons' Cups! Pledges Beneath the Sky!",
  767: 'A Volatile Situation! The Dog and the Cat and the Samurai!',
  783: 'Sanji’s Homecoming! Into Big Mom’s Territory!',
  808: 'A Heartbreaking Duel! Luffy vs. Sanji!',
  856: 'The Forbidden Secret! Katakuri’s Merienda!',
  870: 'A Fist of Divine Speed! Pushing Past Every Limit!',
  877: 'The Parting Time! Pudding’s Last Wish!',
  889: 'Finally, It Starts! The Conspiracy-filled Reverie!',
  892: 'The Land of Wano! To the Samurai Country Where Cherry Blossoms Flutter!',
  914: 'Finally Clashing! The Ferocious Luffy vs. Kaido!',
  957: 'Big News! An Incident That Will Affect the Seven Warlords!',
  968: 'The King of the Pirates Is Born! Arriving at the Last Island!',
  982: "Kaido's Trump Card! The Tobi Roppo Appear!",
  1000: 'Overwhelming Strength! The Straw Hats Come Together!',
  1015: 'Straw Hat Luffy! The Man Who Will Become the King of the Pirates!',
  1061: 'The Strike of an Ifrit! Sanji vs. Queen!',
  1062: 'The Three-Sword Style of the Supreme King! Zoro vs. King!',
  1071: "Luffy's Peak! Drums of Liberation",
  1076: 'The World That Luffy Wants!',
  1085: 'The Last Curtain! Luffy and Momonosuke’s Vow!',
  1086: 'A New Era! Shifting Titles Across the Sea!',
  1089: 'Entering a New Chapter! Luffy and Sabo’s Paths!',
  1100: 'Powers on a Different Level! Luffy vs. Lucci!',
  1114: 'For the Beloved Pupil! The Fist of Vice Admiral Garp!',
  1122: 'The Last Lesson! Impact Inherited!',
  1136: 'Kuma’s Life',
  1155: 'Departure from the Future Island Egghead',
  1156: 'Elbaph! Arrival at the Land of Giants!',
  1180: 'Elbaph Seasonal Finale (2026 Run)',
};

export function getEpisodeKind(ep: number): EpisodeKind {
  if (FILLER_EPISODES.has(ep)) return 'filler';
  if (MIXED_EPISODES.has(ep)) return 'mixed';
  return 'canon';
}

export function getEpisodeCount(start: number, end: number): number {
  return end - start + 1;
}

export function getEpisodeList(start: number, end: number): number[] {
  const arr: number[] = [];
  for (let i = start; i <= end; i += 1) arr.push(i);
  return arr;
}
