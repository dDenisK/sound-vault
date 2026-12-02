import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { releaseStoreService } from './ReleaseStoreService';
import { settingsService } from './SettingsService';

const ReleaseContext = createContext(null);

export function ReleaseProvider({ children }) {
  const [releases, setReleases] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [storageError, setStorageError] = useState(null);
  const [theme, setTheme] = useState(() => settingsService.getTheme());
  const [defaultSort, setDefaultSort] = useState(() => settingsService.getDefaultSort());

  useEffect(() => {
    settingsService.applyThemeToDocument(theme);
  }, [theme]);

  const refreshReleases = useCallback(async () => {
    try {
      const list = await releaseStoreService.getAll();
      setReleases(list);
      setStorageError(null);
    } catch (err) {
      setStorageError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    releaseStoreService
      .getAll()
      .then((list) => {
        if (!active) return;
        setReleases(list);
        setStorageError(null);
      })
      .catch((err) => {
        if (!active) return;
        setStorageError(err.message);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      return settingsService.setTheme(next);
    });
  }, []);

  const updateDefaultSort = useCallback((newSort) => {
    const saved = settingsService.setDefaultSort(newSort);
    setDefaultSort(saved);
  }, []);

  const addRelease = useCallback(
    async (formData) => {
      const created = await releaseStoreService.add(formData);
      await refreshReleases();
      return created;
    },
    [refreshReleases]
  );

  const updateRelease = useCallback(
    async (id, updatedData) => {
      const updated = await releaseStoreService.update(id, updatedData);
      await refreshReleases();
      return updated;
    },
    [refreshReleases]
  );

  const deleteRelease = useCallback(
    async (id) => {
      await releaseStoreService.remove(id);
      await refreshReleases();
    },
    [refreshReleases]
  );

  const toggleFavorite = useCallback(
    async (id) => {
      await releaseStoreService.toggleFavorite(id);
      await refreshReleases();
    },
    [refreshReleases]
  );

  const exportBackup = useCallback(async () => {
    return await releaseStoreService.exportToJson();
  }, []);

  const importBackup = useCallback(
    async (jsonText) => {
      const count = await releaseStoreService.importFromJson(jsonText);
      await refreshReleases();
      return count;
    },
    [refreshReleases]
  );

  const clearCatalog = useCallback(async () => {
    await releaseStoreService.clearCatalog();
    await refreshReleases();
  }, [refreshReleases]);

  return (
    <ReleaseContext.Provider
      value={{
        releases,
        isLoading,
        storageError,
        theme,
        toggleTheme,
        defaultSort,
        updateDefaultSort,
        addRelease,
        updateRelease,
        deleteRelease,
        toggleFavorite,
        exportBackup,
        importBackup,
        clearCatalog
      }}
    >
      {children}
    </ReleaseContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useReleaseStore() {
  const context = useContext(ReleaseContext);
  if (!context) {
    throw new Error('useReleaseStore має використовуватися всередині ReleaseProvider');
  }
  return context;
}