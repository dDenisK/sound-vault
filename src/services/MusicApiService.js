const ITUNES_API_URL = import.meta.env.PROD
  ? '/api/itunes'
  : 'https://itunes.apple.com/search';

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

    const response = await fetch(`${ITUNES_SEARCH_URL}?${params.toString()}`, {
      method: 'GET',
      signal
    });

    if (!response.ok) {
      throw new Error(`Помилка сервера iTunes API (HTTP ${response.status})`);
    }

    const data = await response.json();
    const results = Array.isArray(data.results) ? data.results : [];
    const queryTokens = cacheKey.split(/\s+/).filter(Boolean);

    const mapped = results
      .filter((item) => {
        const name = (item.collectionName || '').toLowerCase();
        const isSingleByTitle = name.endsWith('- single') || name.endsWith('(single)');
        const isSingleByTracks = typeof item.trackCount === 'number' && item.trackCount <= 1;
        return !isSingleByTitle && !isSingleByTracks;
      })
      .map((item) => {
        const releaseYear = item.releaseDate
          ? new Date(item.releaseDate).getFullYear()
          : new Date().getFullYear();

        const highResCover = item.artworkUrl100
          ? item.artworkUrl100.replace('100x100bb', '600x600bb')
          : null;

        const titleLower = (item.collectionName || '').toLowerCase();
        const matchScore = queryTokens.reduce(
          (score, token) => (titleLower.includes(token) ? score + 1 : score),
          0
        );

        return {
          externalId: item.collectionId,
          title: item.collectionName || 'Без назви',
          author: item.artistName || 'Невідомий автор',
          year: releaseYear,
          rawGenre: item.primaryGenreName || '',
          trackCount: item.trackCount || null,
          coverUrl: highResCover,
          _matchScore: matchScore
        };
      })
      .sort((a, b) => b._matchScore - a._matchScore)
      .slice(0, 6)
      .map(({ _matchScore, ...cleanItem }) => cleanItem);

    this._cache.set(cacheKey, mapped);
    return mapped;
  }
}

export const musicApiService = new MusicApiService();