import { Link } from 'react-router-dom';
import { useLibraryViewModel } from '../viewmodels/useLibraryViewModel';
import ReleaseCard from '../components/ReleaseCard';

export default function LibraryPage() {
  const {
    totalCount,
    filteredReleases,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    onlyFavorites,
    setOnlyFavorites,
    sortBy,
    setSortBy,
    hasActiveFilters,
    resetFiltersCommand,
    deleteReleaseCommand,
    toggleFavoriteCommand
  } = useLibraryViewModel();

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Каталог фонотеки</h2>
          <p className="panel-subtitle">
            Клікніть на картку релізу, щоб відкрити деталі або відредагувати запис
          </p>
        </div>
        <div className="panel-header-actions">
          <span className="panel-hint">ARCHIVE // 2026</span>
          <Link to="/add" className="btn btn-primary btn-small">
            + Новий реліз
          </Link>
        </div>
      </div>

      {/* Панель пошуку, фільтрації та сортування */}
      <div className="filter-bar">
        <div className="search-input-wrap">
          <input
            type="text"
            placeholder="Пошук за назвою, автором чи тегом..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <select
          className="filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Фільтр за статусом"
        >
          <option value="Усі">Усі статуси</option>
          <option value="У черзі">У черзі</option>
          <option value="У ротації">У ротації</option>
          <option value="Прослухано">Прослухано</option>
        </select>

        <select
          className="filter-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Сортування релізів"
        >
          <option value="newest">Сортування: Новіші</option>
          <option value="rating-desc">Оцінка: Від найвищої</option>
          <option value="rating-asc">Оцінка: Від найнижчої</option>
          <option value="year-desc">Рік: Від новіших</option>
          <option value="title-asc">Назва: А → Я</option>
        </select>

        <button
          type="button"
          className={`fav-filter-btn ${onlyFavorites ? 'active' : ''}`}
          onClick={() => setOnlyFavorites(!onlyFavorites)}
        >
          <span>{onlyFavorites ? '★ Улюблені' : '☆ Улюблені'}</span>
        </button>
      </div>

      {/* Статус-бар результатів */}
      <div className="results-status-bar">
        <span className="results-count">
          Показано: <strong>{filteredReleases.length}</strong> з {totalCount}
        </span>

        {hasActiveFilters && (
          <button
            type="button"
            className="reset-filters-btn"
            onClick={resetFiltersCommand}
          >
            Скинути фільтри
          </button>
        )}
      </div>

      {filteredReleases.length === 0 ? (
        <div className="empty-state">
          {totalCount === 0
            ? 'Каталог порожній. Додайте перший реліз до своєї колекції.'
            : 'За вказаними критеріями пошуку релізів не знайдено.'}
        </div>
      ) : (
        <div className="cards-stack">
          {filteredReleases.map((item) => (
            <ReleaseCard
              key={item.id}
              release={item}
              onDelete={deleteReleaseCommand}
              onToggleFavorite={toggleFavoriteCommand}
            />
          ))}
        </div>
      )}
    </section>
  );
}