const ITUNES_API_URL = 'https://itunes.apple.com/search';

function fetchJsonp(url, signal = null, timeoutMs = 10000) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Запит скасовано', 'AbortError'));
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
      reject(new DOMException('Запит скасовано', 'AbortError'));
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

class MusicApiService {
  constructor() {
    this._cache = new Map();
  }

  async searchAlbums(query, signal = null) {
    const trimmed = query.trim();
    if (!trimmed) return [];

    const cacheKey = trimmed.toLowerCase();
    if (this._cache.has(cacheKey)) {
      return this._cache.get(cacheKey);
    }

    const params = new URLSearchParams({
      term: trimmed,
      country: 'US',
      media: 'music',
      entity: 'album',
      limit: '50'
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

    // Піднімаємо нагору альбоми, назва яких точно збігається або містить запит
    const sortedList = [...sourceList].sort((a, b) => {
      const aTitle = (a.collectionName || '').toLowerCase();
      const bTitle = (b.collectionName || '').toLowerCase();
      const aExact = aTitle === cacheKey ? 2 : aTitle.includes(cacheKey) ? 1 : 0;
      const bExact = bTitle === cacheKey ? 2 : bTitle.includes(cacheKey) ? 1 : 0;
      return bExact - aExact;
    });

    const mapped = sortedList.slice(0, 6).map((item) => {
      const releaseYear = item.releaseDate
        ? new Date(item.releaseDate).getFullYear()
        : new Date().getFullYear();

      const highResCover = item.artworkUrl100
        ? item.artworkUrl100.replace('100x100bb', '600x600bb')
        : null;

      return {
        externalId: item.collectionId,
        title: item.collectionName || 'Без назви',
        author: item.artistName || 'Невідомий автор',
        year: Number.isFinite(releaseYear) ? releaseYear : new Date().getFullYear(),
        rawGenre: item.primaryGenreName || '',
        coverUrl: highResCover
      };
    });

    this._cache.set(cacheKey, mapped);
    return mapped;
  }
}

export const musicApiService = new MusicApiService();