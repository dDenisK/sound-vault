export const MAX_TITLE_LENGTH = 120;
export const MAX_AUTHOR_LENGTH = 100;
export const MAX_NOTE_LENGTH = 500;

export const CURRENT_YEAR = new Date().getFullYear();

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
  if (status === 'У ротації') return 'badge badge-rotation';
  if (status === 'Прослухано') return 'badge badge-listened';
  return 'badge badge-queue';
}

export function validateRelease(data) {
  const errors = {};

  if (!data.title || !data.title.trim()) {
    errors.title = 'Введіть назву релізу';
  } else if (data.title.trim().length > MAX_TITLE_LENGTH) {
    errors.title = `Назва не може перевищувати ${MAX_TITLE_LENGTH} символів`;
  }

  if (!data.author || !data.author.trim()) {
    errors.author = 'Введіть автора релізу';
  } else if (data.author.trim().length > MAX_AUTHOR_LENGTH) {
    errors.author = `Ім'я автора не може перевищувати ${MAX_AUTHOR_LENGTH} символів`;
  }

  const numericYear = Number(data.year);
  if (!numericYear || numericYear < 1900 || numericYear > CURRENT_YEAR) {
    errors.year = `Рік має бути від 1900 до ${CURRENT_YEAR}`;
  }

  if (!Array.isArray(data.genres) || data.genres.length === 0) {
    errors.genres = 'Оберіть хоча б один жанр';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

export function createRelease(data, existingId = null) {
  return {
    id: existingId ?? Date.now(),
    title: data.title.trim(),
    author: data.author.trim(),
    year: Number(data.year),
    genres: [...data.genres],
    status: data.status || 'У черзі',
    rating: Number(data.rating),
    isFavorite: Boolean(data.isFavorite),
    note: (data.note || '').trim(),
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
  if (normalized.includes('electronic') || normalized.includes('dance') || normalized.includes('house')) {
    return ['Electronic / House'];
  }
  if (normalized.includes('rock') || normalized.includes('alternative') || normalized.includes('metal') || normalized.includes('indie')) {
    return ['Rock / Alternative'];
  }
  if (normalized.includes('jazz') || normalized.includes('instrumental') || normalized.includes('classical')) {
    return ['Jazz / Instrumental'];
  }
  if (rawGenre.trim()) {
    return [rawGenre.trim()];
  }
  return ['Hip-Hop / Rap'];
}