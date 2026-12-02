import { useState, useMemo } from 'react';
import { useReleaseStore } from '../services/ReleaseContext';

export function useLibraryViewModel() {
  const {
    releases,
    deleteRelease,
    toggleFavorite,
    defaultSort,
    updateDefaultSort
  } = useReleaseStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Усі');
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const handleSortChange = (newSort) => {
    updateDefaultSort(newSort);
  };

  const filteredReleases = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();

    const filtered = releases.filter((item) => {
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.author.toLowerCase().includes(query) ||
        item.genres.some((g) => g.toLowerCase().includes(query));

      const matchesStatus = statusFilter === 'Усі' || item.status === statusFilter;
      const matchesFavorite = !onlyFavorites || item.isFavorite;

      return matchesSearch && matchesStatus && matchesFavorite;
    });

    return [...filtered].sort((a, b) => {
      if (defaultSort === 'rating-desc') return b.rating - a.rating;
      if (defaultSort === 'rating-asc') return a.rating - b.rating;
      if (defaultSort === 'year-desc') return b.year - a.year;
      if (defaultSort === 'title-asc') return a.title.localeCompare(b.title, 'uk');
      return 0; // 'newest' — природний порядок додавання в IndexedDB
    });
  }, [releases, searchQuery, statusFilter, onlyFavorites, defaultSort]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) || statusFilter !== 'Усі' || onlyFavorites;

  const resetFiltersCommand = () => {
    setSearchQuery('');
    setStatusFilter('Усі');
    setOnlyFavorites(false);
  };

  const deleteReleaseCommand = async (id) => {
    await deleteRelease(id);
  };

  const toggleFavoriteCommand = async (id) => {
    await toggleFavorite(id);
  };

  return {
    totalCount: releases.length,
    filteredReleases,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    onlyFavorites,
    setOnlyFavorites,
    sortBy: defaultSort,
    setSortBy: handleSortChange,
    hasActiveFilters,
    resetFiltersCommand,
    deleteReleaseCommand,
    toggleFavoriteCommand
  };
}