import { useState, useEffect, useRef } from 'react';
import {
  CURRENT_YEAR,
  validateRelease,
  mapApiGenreToLocal
} from '../models/ReleaseModel';
import { musicApiService } from '../services/MusicApiService';

export function useReleaseFormViewModel({ initialData = null, onSubmitSuccess }) {
  const [title, setTitle] = useState(initialData?.title ?? '');
  const [author, setAuthor] = useState(initialData?.author ?? '');
  const [year, setYear] = useState(initialData?.year ?? CURRENT_YEAR);
  const [selectedGenres, setSelectedGenres] = useState(
    initialData?.genres ?? ['Hip-Hop / Rap']
  );
  const [status, setStatus] = useState(initialData?.status ?? 'У черзі');
  const [rating, setRating] = useState(initialData?.rating ?? 8.5);
  const [isFavorite, setIsFavorite] = useState(initialData?.isFavorite ?? false);
  const [note, setNote] = useState(initialData?.note ?? '');
  const [coverUrl, setCoverUrl] = useState(initialData?.coverUrl ?? null);
  const [errors, setErrors] = useState({});

  // Стан взаємодії з REST API (iTunes Search API)
  const [apiQuery, setApiQuery] = useState('');
  const [apiResults, setApiResults] = useState([]);
  const [isSearchingApi, setIsSearchingApi] = useState(false);
  const [apiError, setApiError] = useState('');
  const [apiSearchedOnce, setApiSearchedOnce] = useState(false);
  const abortControllerRef = useRef(null);

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title);
      setAuthor(initialData.author);
      setYear(initialData.year);
      setSelectedGenres(initialData.genres);
      setStatus(initialData.status);
      setRating(initialData.rating);
      setIsFavorite(initialData.isFavorite);
      setNote(initialData.note || '');
      setCoverUrl(initialData.coverUrl ?? null);
      setErrors({});
    }
  }, [initialData]);

  const searchCatalogCommand = async () => {
    const trimmed = apiQuery.trim();
    if (!trimmed) {
      setApiError('Введіть назву альбому або виконавця для пошуку.');
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsSearchingApi(true);
    setApiError('');
    setApiSearchedOnce(true);

    try {
      const found = await musicApiService.searchAlbums(trimmed, controller.signal);
      setApiResults(found);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setApiError(
          'Не вдалося отримати дані з iTunes API. Перевірте підключення до Інтернету.'
        );
        setApiResults([]);
      }
    } finally {
      setIsSearchingApi(false);
    }
  };

  const applyApiReleaseCommand = (apiItem) => {
    setTitle(apiItem.title);
    setAuthor(apiItem.author);
    const clampedYear = Math.min(Math.max(Number(apiItem.year) || CURRENT_YEAR, 1900), CURRENT_YEAR);
    setYear(clampedYear);
    setSelectedGenres(mapApiGenreToLocal(apiItem.rawGenre));
    setCoverUrl(apiItem.coverUrl || null);
    setErrors({});
  };

  const clearCoverCommand = () => {
    setCoverUrl(null);
  };

  const uploadCustomCoverCommand = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({
        ...prev,
        cover: 'Оберіть файл зображення (JPG, PNG або WebP).'
      }));
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const MAX_SIZE = 480;
        const scale = Math.min(MAX_SIZE / img.width, MAX_SIZE / img.height, 1);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.86);
        setCoverUrl(compressedDataUrl);
        setErrors((prev) => {
          const { cover, ...rest } = prev;
          return rest;
        });
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const formData = {
    title,
    author,
    year: Number(year),
    genres: selectedGenres,
    status,
    rating: Number(rating),
    isFavorite,
    note,
    coverUrl
  };

  const submitCommand = async (e) => {
    if (e) e.preventDefault();

    const validation = validateRelease(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return false;
    }

    setErrors({});
    if (onSubmitSuccess) {
      await onSubmitSuccess(formData);
    }
    return true;
  };

  const resetFormCommand = () => {
    setTitle('');
    setAuthor('');
    setYear(CURRENT_YEAR);
    setSelectedGenres(['Hip-Hop / Rap']);
    setStatus('У черзі');
    setRating(8.5);
    setIsFavorite(false);
    setNote('');
    setCoverUrl(null);
    setErrors({});
  };

  return {
    title,
    setTitle,
    author,
    setAuthor,
    year,
    setYear,
    selectedGenres,
    setSelectedGenres,
    status,
    setStatus,
    rating,
    setRating,
    isFavorite,
    setIsFavorite,
    note,
    setNote,
    coverUrl,
    clearCoverCommand,
    uploadCustomCoverCommand,
    errors,
    previewRelease: {
      id: initialData?.id ?? 0,
      ...formData
    },
    apiQuery,
    setApiQuery,
    apiResults,
    isSearchingApi,
    apiError,
    apiSearchedOnce,
    searchCatalogCommand,
    applyApiReleaseCommand,
    submitCommand,
    resetFormCommand
  };
}