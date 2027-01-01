import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const DATA_PATH = resolve(process.cwd(), 'src/data/latestEpisodes.json');
const BASE_TOTAL_EPISODES = 1180;
const ANILIST_ENDPOINT = 'https://graphql.anilist.co';
const JIKAN_BASE = 'https://api.jikan.moe/v4/anime/21/episodes';
const TIMEOUT_MS = 15_000;

async function fetchJson(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} from ${url}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchFromAniList() {
  const query = `
    query {
      Media(id: 21, type: ANIME) {
        episodes
        nextAiringEpisode {
          episode
          airingAt
        }
      }
    }
  `;
  const json = await fetchJson(ANILIST_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ query }),
  });
  const media = json?.data?.Media;
  if (!media) throw new Error('AniList returned no Media object');

  const nextEp = Number(media.nextAiringEpisode?.episode);
  const nextAt = Number(media.nextAiringEpisode?.airingAt);
  const staticEps = Number(media.episodes);

  let aired = 0;
  if (Number.isInteger(nextEp) && nextEp > 1) {
    aired = nextEp - 1;
  } else if (Number.isInteger(staticEps) && staticEps > 0) {
    aired = staticEps;
  }

  return {
    totalEpisodes: aired,
    nextAiringEpisode: Number.isInteger(nextEp) && nextEp > 0 ? nextEp : null,
    nextAiringAt: Number.isFinite(nextAt) && nextAt > 0 ? new Date(nextAt * 1000).toISOString() : null,
  };
}

async function fetchExtraFillersFromJikan(minEp, maxEp) {
  const fillers = new Set();
  if (maxEp <= minEp) return [];

  // Jikan returns 100 episodes per page. Only inspect pages covering new episodes.
  const startPage = Math.max(1, Math.floor((minEp + 1) / 100) + 1);
  const endPage = Math.max(startPage, Math.ceil(maxEp / 100));

  for (let page = startPage; page <= endPage; page += 1) {
    try {
      const json = await fetchJson(`${JIKAN_BASE}?page=${page}`);
      const rows = Array.isArray(json?.data) ? json.data : [];
      for (const row of rows) {
        const epNum = Number(row?.mal_id);
        if (Number.isInteger(epNum) && epNum > minEp && epNum <= maxEp) {
          if (row?.filler === true || row?.recap === true) {
            fillers.add(epNum);
          }
        }
      }
      if (page < endPage) {
        await new Promise((r) => setTimeout(r, 700)); // polite pause for Jikan rate limit
      }
    } catch (err) {
      console.warn(`Warning: Jikan page ${page} skipped (${err.message})`);
    }
  }

  return Array.from(fillers).sort((a, b) => a - b);
}

async function main() {
  const raw = await readFile(DATA_PATH, 'utf8');
  const current = JSON.parse(raw);
  const prevTotal = Math.max(BASE_TOTAL_EPISODES, Number(current.totalEpisodes) || BASE_TOTAL_EPISODES);

  const ani = await fetchFromAniList();
  // Never shrink episode count if an upstream API lags or returns incomplete data.
  const nextTotal = Math.max(prevTotal, ani.totalEpisodes || 0);

  const prevFillers = new Set(
    Array.isArray(current.extraFillerEpisodes)
      ? current.extraFillerEpisodes.filter((n) => Number.isInteger(n) && n > BASE_TOTAL_EPISODES)
      : []
  );

  let discoveredFillers = [];
  if (nextTotal > BASE_TOTAL_EPISODES) {
    discoveredFillers = await fetchExtraFillersFromJikan(BASE_TOTAL_EPISODES, nextTotal);
    for (const ep of discoveredFillers) prevFillers.add(ep);
  }
  const mergedFillers = Array.from(prevFillers).sort((a, b) => a - b);

  const changed =
    nextTotal !== current.totalEpisodes ||
    ani.nextAiringEpisode !== current.nextAiringEpisode ||
    ani.nextAiringAt !== current.nextAiringAt ||
    JSON.stringify(mergedFillers) !== JSON.stringify(current.extraFillerEpisodes ?? []);

  if (!changed) {
    console.log(`No new One Piece episodes (still at Ep ${prevTotal}).`);
    return;
  }

  const nextPayload = {
    totalEpisodes: nextTotal,
    extraFillerEpisodes: mergedFillers,
    source: 'anilist+jikan',
    nextAiringEpisode: ani.nextAiringEpisode,
    nextAiringAt: ani.nextAiringAt,
    updatedAt: new Date().toISOString(),
  };

  await writeFile(DATA_PATH, `${JSON.stringify(nextPayload, null, 2)}\n`, 'utf8');
  console.log(`Updated latestEpisodes.json: Ep ${prevTotal} -> Ep ${nextTotal} (${mergedFillers.length} extra filler/recap tags).`);
}

main().catch((err) => {
  console.error(`Episode update failed: ${err.message}`);
  process.exit(1);
});
