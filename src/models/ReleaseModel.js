export const MAX_TITLE_LENGTH = 120;
export const MAX_AUTHOR_LENGTH = 100;
export const MAX_NOTE_LENGTH = 500;

export const CURRENT_YEAR = new Date().getFullYear();
export const MAX_RELEASE_YEAR = CURRENT_YEAR + 1;

export const DEFAULT_GENRES = [
  'Hip-Hop / Rap',
  'Pop / R&B',
  'Neo-Soul / Funk',
  'Electronic / House',
  'Rock / Alternative',
  'Trap',
  'Jazz / Instrumental'
];

export const RELEASE_STATUSES = ['У черзі', 'У ротації', 'Прослухано'];

export function getAuthorInitials(author) {
  if (!author || !author.trim()) return 'SV';
  const words = author.trim().split(/\s+/);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function getStatusBadgeClass(status) {
  if (status === 'У ротації') return 'status-badge status-rotation';
  if (status === 'Прослухано') return 'status-badge status-listened';
  return 'status-badge status-queue';
}

export function normalizeReleaseKey(author = '', title = '') {
  const clean = (str) =>
    str
      .toLowerCase()
      .replace(/[([].*?[)\]]/g, ' ')
      .replace(/\s[-–—]\s(ep|deluxe.*|expanded.*|remaster.*|special.*)$/i, '')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim();
  return `${clean(author)}|${clean(title)}`;
}

export function isDuplicateRelease(releases, author, title, excludeId = null) {
  const targetKey = normalizeReleaseKey(author, title);
  if (!targetKey || targetKey === '|') return false;
  return releases.some(
    (item) =>
      item.id !== excludeId &&
      normalizeReleaseKey(item.author, item.title) === targetKey
  );
}

export function validateRelease(data) {
  const errors = {};

  if (!data.title || !String(data.title).trim()) {
    errors.title = 'Введіть назву релізу';
  } else if (String(data.title).trim().length > MAX_TITLE_LENGTH) {
    errors.title = `Назва не може перевищувати ${MAX_TITLE_LENGTH} символів`;
  }

  if (!data.author || !String(data.author).trim()) {
    errors.author = 'Введіть автора релізу';
  } else if (String(data.author).trim().length > MAX_AUTHOR_LENGTH) {
    errors.author = `Ім'я автора не може перевищувати ${MAX_AUTHOR_LENGTH} символів`;
  }

  const numericYear = Number(data.year);
  if (
    !Number.isInteger(numericYear) ||
    numericYear < 1900 ||
    numericYear > MAX_RELEASE_YEAR
  ) {
    errors.year = `Рік має бути цілим числом від 1900 до ${MAX_RELEASE_YEAR}`;
  }

  if (!Array.isArray(data.genres) || data.genres.length === 0) {
    errors.genres = 'Оберіть хоча б один жанр';
  }

  if (!RELEASE_STATUSES.includes(data.status)) {
    errors.status = 'Оберіть коректний статус прослуховування';
  }

  const numericRating = Number(data.rating);
  if (!Number.isFinite(numericRating) || numericRating < 0 || numericRating > 10) {
    errors.rating = 'Оцінка має бути в діапазоні від 0.0 до 10.0';
  }

  if (data.note && String(data.note).trim().length > MAX_NOTE_LENGTH) {
    errors.note = `Нотатка не може перевищувати ${MAX_NOTE_LENGTH} символів`;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

export function createRelease(data, existingId = null) {
  const parsedRating = Number(data.rating);
  const safeRating = Number.isFinite(parsedRating)
    ? Math.min(Math.max(Number(parsedRating.toFixed(1)), 0), 10)
    : 8.5;

  const safeStatus = RELEASE_STATUSES.includes(data.status)
    ? data.status
    : 'У черзі';

  const safeGenres = Array.isArray(data.genres)
    ? data.genres.map((g) => String(g).trim()).filter(Boolean)
    : [];

  return {
    id: existingId ?? Date.now(),
    title: String(data.title || '').trim(),
    author: String(data.author || '').trim(),
    year: Number(data.year),
    genres: safeGenres.length > 0 ? safeGenres : ['Hip-Hop / Rap'],
    status: safeStatus,
    rating: safeRating,
    isFavorite: Boolean(data.isFavorite),
    note: String(data.note || '').trim().slice(0, MAX_NOTE_LENGTH),
    coverUrl: data.coverUrl || null,
    createdAt: data.createdAt || new Date().toISOString()
  };
}

export function mapApiGenreToLocal(rawGenre = '') {
  const normalized = rawGenre.toLowerCase();
  if (normalized.includes('hip-hop') || normalized.includes('rap')) {
    return ['Hip-Hop / Rap'];
  }
  if (normalized.includes('r&b') || normalized.includes('soul')) {
    return ['Pop / R&B', 'Neo-Soul / Funk'];
  }
  if (normalized.includes('pop')) {
    return ['Pop / R&B'];
  }
  if (
    normalized.includes('electronic') ||
    normalized.includes('dance') ||
    normalized.includes('house')
  ) {
    return ['Electronic / House'];
  }
  if (
    normalized.includes('rock') ||
    normalized.includes('alternative') ||
    normalized.includes('metal') ||
    normalized.includes('indie')
  ) {
    return ['Rock / Alternative'];
  }
  if (
    normalized.includes('jazz') ||
    normalized.includes('instrumental') ||
    normalized.includes('classical')
  ) {
    return ['Jazz / Instrumental'];
  }
  if (rawGenre.trim()) {
    return [rawGenre.trim()];
  }
  return ['Hip-Hop / Rap'];
}