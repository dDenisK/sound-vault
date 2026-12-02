const STORAGE_KEYS = {
  THEME: 'soundvault_theme',
  DEFAULT_SORT: 'soundvault_default_sort'
};

class SettingsService {
  getTheme() {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    return saved === 'light' ? 'light' : 'dark';
  }

  setTheme(theme) {
    const validTheme = theme === 'light' ? 'light' : 'dark';
    localStorage.setItem(STORAGE_KEYS.THEME, validTheme);
    this.applyThemeToDocument(validTheme);
    return validTheme;
  }

  applyThemeToDocument(theme) {
    document.documentElement.setAttribute('data-theme', theme);
  }

  getDefaultSort() {
    return localStorage.getItem(STORAGE_KEYS.DEFAULT_SORT) || 'newest';
  }

  setDefaultSort(sortValue) {
    localStorage.setItem(STORAGE_KEYS.DEFAULT_SORT, sortValue);
    return sortValue;
  }
}

export const settingsService = new SettingsService();