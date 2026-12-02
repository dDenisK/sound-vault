const STORAGE_KEYS = {
  THEME: 'soundvault_theme',
  DEFAULT_SORT: 'soundvault_default_sort'
};

class SettingsService {
  getTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.THEME);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  }

  setTheme(theme) {
    const validTheme = theme === 'light' ? 'light' : 'dark';
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, validTheme);
    } catch (error) {
      console.warn('Не вдалося зберегти тему у LocalStorage:', error);
    }
    this.applyThemeToDocument(validTheme);
    return validTheme;
  }

  applyThemeToDocument(theme) {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
    }
  }

  getDefaultSort() {
    try {
      return localStorage.getItem(STORAGE_KEYS.DEFAULT_SORT) || 'newest';
    } catch {
      return 'newest';
    }
  }

  setDefaultSort(sortValue) {
    try {
      localStorage.setItem(STORAGE_KEYS.DEFAULT_SORT, sortValue);
    } catch (error) {
      console.warn('Не вдалося зберегти сортування у LocalStorage:', error);
    }
    return sortValue;
  }
}

export const settingsService = new SettingsService();