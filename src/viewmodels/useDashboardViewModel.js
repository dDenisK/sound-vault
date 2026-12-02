import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useReleaseStore } from '../services/ReleaseContext';

export function useDashboardViewModel() {
  const { releases, isLoading, toggleFavorite } = useReleaseStore();
  const navigate = useNavigate();

  const stats = useMemo(() => {
    const total = releases.length;
    const favoritesCount = releases.filter((r) => r.isFavorite).length;
    const inQueueCount = releases.filter((r) => r.status === 'У черзі').length;
    const inRotationCount = releases.filter((r) => r.status === 'У ротації').length;

    const listenedReleases = releases.filter((r) => r.status === 'Прослухано');
    const listenedCount = listenedReleases.length;

    const averageRating =
      listenedCount > 0
        ? (
            listenedReleases.reduce((acc, r) => acc + Number(r.rating), 0) /
            listenedCount
          ).toFixed(1)
        : '—';

    const genreCounts = {};
    releases.forEach((r) => {
      r.genres.forEach((g) => {
        genreCounts[g] = (genreCounts[g] || 0) + 1;
      });
    });

    const topGenreEntry = Object.entries(genreCounts).sort((a, b) => b[1] - a[1])[0];
    const topGenre = topGenreEntry ? topGenreEntry[0] : 'Не визначено';

    return {
      total,
      favoritesCount,
      inQueueCount,
      inRotationCount,
      listenedCount,
      averageRating,
      topGenre
    };
  }, [releases]);

  const inRotationReleases = useMemo(
    () => releases.filter((r) => r.status === 'У ротації').slice(0, 3),
    [releases]
  );

  const recentReleases = useMemo(() => releases.slice(0, 3), [releases]);

  const openLibraryCommand = () => navigate('/library');
  const openAddReleaseCommand = () => navigate('/add');
  const toggleFavoriteCommand = (id) => toggleFavorite(id);

  return {
    isLoading,
    stats,
    inRotationReleases,
    recentReleases,
    openLibraryCommand,
    openAddReleaseCommand,
    toggleFavoriteCommand
  };
}