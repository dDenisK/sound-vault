const ITUNES_API_URL = 'https://itunes.apple.com/search';
const MUSICBRAINZ_URL = 'https://musicbrainz.org/ws/2/release-group';
const COVER_ART_ARCHIVE_URL = 'https://coverartarchive.org/release-group';

const MAX_RESULTS = 12;
const MUSICBRAINZ_LIMIT = 40;
const ITUNES_LIMIT = 50;
const MUSICBRAINZ_MIN_INTERVAL_MS = 1100;
const COVER_PROBE_TIMEOUT_MS = 4000;

// Вторинні типи MusicBrainz, які не потрібні в каталозі альбомів
const EXCLUDED_SECONDARY_TYPES = new Set([
  'live',
  'demo',
  'interview',
  'audiobook',
  'spokenword',
  'audio drama',
  'dj-mix'
]);

const abortError = () => new DOMException('Запит скасовано', 'AbortError');

function fetchJsonp(url, signal = null, timeoutMs = 10000) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(abortError());
      return;
    }

    const callbackName = `__itunes_cb_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const script = document.createElement('script');
    let settled = false;

    const cleanup = () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
      delete window[callbackName];
      clearTimeout(timerId);
      if (signal) {
        signal.removeEventListener('abort', onAbort);
      }
    };

    const onAbort = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(abortError());
    };

    const timerId = setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error('Час очікування відповіді від iTunes API вичерпано'));
    }, timeoutMs);

    window[callbackName] = (data) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(data);
    };

    script.onerror = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error('Не вдалося отримати дані з iTunes API'));
    };

    if (signal) {
      signal.addEventListener('abort', onAbort, { once: true });
    }

    const separator = url.includes('?') ? '&' : '?';
    script.src = `${url}${separator}callback=${callbackName}`;
    document.head.appendChild(script);
  });
}

// Звичайний fetch (MusicBrainz підтримує CORS) з таймаутом та зовнішнім signal
async function fetchJson(url, signal = null, timeoutMs = 10000) {
  if (signal?.aborted) throw abortError();

  const controller = new AbortController();
  const onAbort = () => controller.abort();
  signal?.addEventListener('abort', onAbort, { once: true });
  const timerId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`MusicBrainz відповів зі статусом ${response.status}`);
    }
    return await response.json();
  } catch (err) {
    if (err.name === 'AbortError' && !signal?.aborted) {
      throw new Error('Час очікування відповіді від MusicBrainz вичерпано');
    }
    throw err;
  } finally {
    clearTimeout(timerId);
    signal?.removeEventListener('abort', onAbort);
  }
}

function sleep(ms, signal = null) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(abortError());
      return;
    }
    const onAbort = () => {
      clearTimeout(timerId);
      reject(abortError());
    };
    const timerId = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

// Перевіряє, що картинка реально існує (Cover Art Archive повертає 404, якщо обкладинки немає)
function probeImage(url, timeoutMs = COVER_PROBE_TIMEOUT_MS) {
  return new Promise((resolve) => {
    const img = new Image();
    const timerId = setTimeout(() => resolve(false), timeoutMs);
    img.onload = () => {
      clearTimeout(timerId);
      resolve(true);
    };
    img.onerror = () => {
      clearTimeout(timerId);
      resolve(false);
    };
    img.src = url;
  });
}

function normalize(text = '') {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

// Ключ для дедуплікації: прибираємо "(Deluxe Edition)", "[Explicit]", "- EP" тощо
function makeKey(author, title) {
  const cleanTitle = (title || '')
    .replace(/[([].*?[)\]]/g, ' ')
    .replace(/\s[-–—]\s(ep|deluxe.*|expanded.*|remaster.*|special.*)$/i, '');
  return `${normalize(author)}|${normalize(cleanTitle)}`;
}

function relevanceScore(item, normalizedQuery, tokens) {
  const title = normalize(item.title);
  const author = normalize(item.author);
  let score = 0;

  if (title === normalizedQuery) score += 4;
  else if (title.includes(normalizedQuery)) score += 2;

  if (author === normalizedQuery) score += 3;
  else if (author.includes(normalizedQuery)) score += 2;

  const haystack = `${author} ${title}`;
  const matched = tokens.filter((token) => haystack.includes(token)).length;
  score += (matched / tokens.length) * 2;

  return score;
}

const LUCENE_SPECIAL = /([+\-!(){}[\]^"~*?:\\/&|])/g;
const escapeLucene = (token) => token.replace(LUCENE_SPECIAL, '\\$1');

function buildMusicBrainzQuery(query) {
  const tokens = query.split(/\s+/).filter(Boolean).slice(0, 8).map(escapeLucene);
  const textPart = tokens.map((t) => `(releasegroup:${t} OR artist:${t})`).join(' AND ');
  return `${textPart} AND primarytype:(album OR ep)`;
}

function formatArtistCredit(credit = []) {
  return credit
    .map((part) => `${part.name || part.artist?.name || ''}${part.joinphrase || ''}`)
    .join('')
    .trim();
}

function capitalizeGenre(tag = '') {
  return tag
    .replace(/\bhip hop\b/i, 'hip-hop')
    .replace(/(^|[\s-])(\p{L})/gu, (_, sep, ch) => sep + ch.toUpperCase());
}

async function lastMusicBrainzSlot(state, signal) {
  const now = Date.now();
  const slot = Math.max(now, state.lastCall + MUSICBRAINZ_MIN_INTERVAL_MS);
  state.lastCall = slot;
  if (slot > now) {
    await sleep(slot - now, signal);
  }
}

class MusicApiService {
  constructor() {
    this._cache = new Map();
    this._mbState = { lastCall: 0 };
  }

  async _searchMusicBrainz(query, signal) {
    await lastMusicBrainzSlot(this._mbState, signal);

    const params = new URLSearchParams({
      query: buildMusicBrainzQuery(query),
      limit: String(MUSICBRAINZ_LIMIT),
      fmt: 'json'
    });
    const data = await fetchJson(`${MUSICBRAINZ_URL}?${params.toString()}`, signal);
    const groups = Array.isArray(data['release-groups']) ? data['release-groups'] : [];

    return groups
      .filter((rg) => {
        const secondary = (rg['secondary-types'] || []).map((t) => t.toLowerCase());
        return !secondary.some((t) => EXCLUDED_SECONDARY_TYPES.has(t));
      })
      .map((rg) => {
        const year = parseInt((rg['first-release-date'] || '').slice(0, 4), 10);
        const topTag = [...(rg.tags || [])].sort((a, b) => (b.count || 0) - (a.count || 0))[0];
        return {
          externalId: `mb:${rg.id}`,
          title: rg.title || 'Без назви',
          author: formatArtistCredit(rg['artist-credit']) || 'Невідомий автор',
          year: Number.isFinite(year) ? year : null,
          rawGenre: topTag ? capitalizeGenre(topTag.name) : '',
          coverUrl: null,
          _caaCoverUrl: `${COVER_ART_ARCHIVE_URL}/${rg.id}/front-500`
        };
      });
  }

  async _searchItunes(query, signal) {
    const params = new URLSearchParams({
      term: query,
      country: 'US',
      media: 'music',
      entity: 'album',
      limit: String(ITUNES_LIMIT)
    });

    const data = await fetchJsonp(`${ITUNES_API_URL}?${params.toString()}`, signal);
    const rawResults = Array.isArray(data.results) ? data.results : [];

    // Відсіюємо сингли (1 трек або суфікс "- Single")
    const albumsOnly = rawResults.filter((item) => {
      const name = (item.collectionName || '').toLowerCase();
      const isSingleByTitle = name.endsWith('- single') || name.endsWith('(single)');
      const isSingleByTracks = typeof item.trackCount === 'number' && item.trackCount <= 1;
      return !isSingleByTitle && !isSingleByTracks;
    });

    const sourceList = albumsOnly.length > 0 ? albumsOnly : rawResults;

    return sourceList.map((item) => {
      const year = item.releaseDate ? new Date(item.releaseDate).getFullYear() : NaN;
      return {
        externalId: `it:${item.collectionId}`,
        title: item.collectionName || 'Без назви',
        author: item.artistName || 'Невідомий автор',
        year: Number.isFinite(year) ? year : null,
        rawGenre: item.primaryGenreName || '',
        coverUrl: item.artworkUrl100
          ? item.artworkUrl100.replace('100x100bb', '600x600bb')
          : null,
        _caaCoverUrl: null
      };
    });
  }

  async searchAlbums(query, signal = null) {
    const trimmed = query.trim();
    if (!trimmed) return [];

    const cacheKey = trimmed.toLowerCase();
    if (this._cache.has(cacheKey)) {
      return this._cache.get(cacheKey);
    }

    // Обидва джерела паралельно; збій одного не ламає пошук
    const [mbResult, itunesResult] = await Promise.allSettled([
      this._searchMusicBrainz(trimmed, signal),
      this._searchItunes(trimmed, signal)
    ]);

    if (signal?.aborted) throw abortError();

    if (mbResult.status === 'rejected' && itunesResult.status === 'rejected') {
      throw mbResult.reason;
    }

    const mbItems = mbResult.status === 'fulfilled' ? mbResult.value : [];
    const itunesItems = itunesResult.status === 'fulfilled' ? itunesResult.value : [];

    // Злиття: MusicBrainz — основа (повний каталог, оригінальний рік),
    // iTunes — обкладинка 600x600 і чистий жанр для збігів.
    const merged = new Map();
    for (const item of mbItems) {
      const key = makeKey(item.author, item.title);
      if (!merged.has(key)) merged.set(key, { ...item });
    }
    for (const item of itunesItems) {
      const key = makeKey(item.author, item.title);
      const existing = merged.get(key);
      if (existing) {
        existing.coverUrl = item.coverUrl || existing.coverUrl;
        existing.rawGenre = item.rawGenre || existing.rawGenre;
        existing.year = existing.year ?? item.year;
      } else {
        merged.set(key, { ...item });
      }
    }

    const normalizedQuery = normalize(trimmed);
    const tokens = normalizedQuery.split(' ').filter(Boolean);
    const safeTokens = tokens.length > 0 ? tokens : [normalizedQuery];

    const ranked = [...merged.values()]
      .map((item, index) => ({
        item,
        index,
        score: relevanceScore(item, normalizedQuery, safeTokens)
      }))
      .sort((a, b) => b.score - a.score || a.index - b.index)
      .slice(0, MAX_RESULTS)
      .map(({ item }) => item);

    // Для релізів без обкладинки iTunes пробуємо Cover Art Archive
    await Promise.all(
      ranked.map(async (item) => {
        if (!item.coverUrl && item._caaCoverUrl && (await probeImage(item._caaCoverUrl))) {
          item.coverUrl = item._caaCoverUrl;
        }
      })
    );

    if (signal?.aborted) throw abortError();

    const currentYear = new Date().getFullYear();
    const result = ranked.map((item) => ({
      externalId: item.externalId,
      title: item.title,
      author: item.author,
      year: item.year ?? currentYear,
      rawGenre: item.rawGenre,
      coverUrl: item.coverUrl
    }));

    // Неповну видачу (одне з джерел впало) не кешуємо
    if (mbResult.status === 'fulfilled' && itunesResult.status === 'fulfilled') {
      this._cache.set(cacheKey, result);
    }
    return result;
  }
}

export const musicApiService = new MusicApiService();