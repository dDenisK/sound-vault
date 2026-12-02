import { useNavigate } from 'react-router-dom';
import { CURRENT_YEAR, RELEASE_STATUSES } from '../models/ReleaseModel';
import { useReleaseStore } from '../services/ReleaseContext';
import { useReleaseFormViewModel } from '../viewmodels/useReleaseFormViewModel';
import GenreSelector from '../components/GenreSelector';
import RatingSlider from '../components/RatingSlider';
import ReleaseCard from '../components/ReleaseCard';

export default function AddReleasePage() {
  const navigate = useNavigate();
  const { addRelease } = useReleaseStore();

  const vm = useReleaseFormViewModel({
    onSubmitSuccess: async (formData) => {
      const created = await addRelease(formData);
      navigate(`/release/${created.id}`);
    }
  });

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/library');
    }
  };

  return (
    <div className="page-stack">
      <div className="page-top-bar">
        <button type="button" className="btn btn-secondary btn-small" onClick={handleBack}>
          ← Назад
        </button>
        <span className="panel-hint">CREATE // REST API + FORM</span>
      </div>

      {/* Панель живого пошуку релізів (MusicBrainz + iTunes) */}
      <section className="panel api-search-panel">
        <div className="panel-header">
          <div>
            <h2>Швидкий пошук релізу в музичних каталогах</h2>
            <p className="panel-subtitle">
              Знайдіть реліз у мережі, щоб автоматично заповнити поля та завантажити обкладинку
            </p>
          </div>
          <span className="panel-hint">MUSICBRAINZ + ITUNES // GET</span>
        </div>

        <div className="api-search-bar">
          <input
            type="text"
            placeholder="Наприклад: Daft Punk Random Access Memories або Kendrick Lamar..."
            value={vm.apiQuery}
            onChange={(e) => vm.setApiQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                vm.searchCatalogCommand();
              }
            }}
          />
          <button
            type="button"
            className="btn btn-primary btn-small"
            onClick={vm.searchCatalogCommand}
            disabled={vm.isSearchingApi}
          >
            {vm.isSearchingApi ? 'Пошук...' : 'Знайти реліз'}
          </button>
        </div>

        {vm.isSearchingApi && (
          <div className="api-status-box">
            <span className="api-spinner" aria-hidden="true" />
            <span>Пошук у MusicBrainz та iTunes...</span>
          </div>
        )}

        {vm.apiError && (
          <div className="api-error-box" role="alert">
            {vm.apiError}
          </div>
        )}

        {!vm.isSearchingApi && !vm.apiError && vm.apiResults.length > 0 && (
          <div className="api-results-grid">
            {vm.apiResults.map((item) => (
              <button
                key={item.externalId}
                type="button"
                className="api-result-card"
                onClick={() => vm.applyApiReleaseCommand(item)}
                title="Натисніть, щоб підставити дані у форму нижче"
              >
                {item.coverUrl ? (
                  <img
                    src={item.coverUrl}
                    alt={item.title}
                    className="api-result-cover"
                  />
                ) : (
                  <div className="api-result-cover-fallback">SV</div>
                )}

                <div className="api-result-info">
                  <strong className="api-result-title">{item.title}</strong>
                  <span className="api-result-author">{item.author}</span>
                  <span className="api-result-meta">
                    {item.year} {item.rawGenre ? `· ${item.rawGenre}` : ''}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}

        {!vm.isSearchingApi &&
          !vm.apiError &&
          vm.apiSearchedOnce &&
          vm.apiResults.length === 0 && (
            <p className="api-empty-hint">
              За вашим запитом альбомів не знайдено. Спробуйте вказати виконавця й назву разом
              або додайте реліз вручну у формі нижче.
            </p>
          )}
      </section>

      <div className="form-preview-grid">
        {/* Ліва колонка: Форма */}
        <section className="panel">
          <div className="panel-header">
            <h2>Додати новий реліз</h2>
            <span className="panel-hint">EDIT // 01</span>
          </div>

          <form onSubmit={vm.submitCommand} noValidate>
            <div className="form-group">
              <label htmlFor="title">Назва релізу *</label>
              <input
                id="title"
                type="text"
                placeholder="Введіть назву релізу..."
                value={vm.title}
                onChange={(e) => vm.setTitle(e.target.value)}
                className={vm.errors.title ? 'input-error' : ''}
              />
              {vm.errors.title && <span className="error-text">{vm.errors.title}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="author">Автор *</label>
              <input
                id="author"
                type="text"
                placeholder="Введіть автора..."
                value={vm.author}
                onChange={(e) => vm.setAuthor(e.target.value)}
                className={vm.errors.author ? 'input-error' : ''}
              />
              {vm.errors.author && <span className="error-text">{vm.errors.author}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="year">Рік виходу</label>
                <input
                  id="year"
                  type="number"
                  min="1900"
                  max={CURRENT_YEAR}
                  value={vm.year}
                  onChange={(e) => vm.setYear(e.target.value)}
                  className={vm.errors.year ? 'input-error' : ''}
                />
                {vm.errors.year && <span className="error-text">{vm.errors.year}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="status">Статус прослуховування</label>
                <select
                  id="status"
                  value={vm.status}
                  onChange={(e) => vm.setStatus(e.target.value)}
                >
                  {RELEASE_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <GenreSelector
              selectedGenres={vm.selectedGenres}
              onChange={vm.setSelectedGenres}
              error={vm.errors.genres}
            />

            <RatingSlider value={vm.rating} onChange={vm.setRating} />

            <div className="form-group">
              <label htmlFor="note">Нотатка / враження</label>
              <textarea
                id="note"
                rows="3"
                placeholder="Улюблені треки, настрій альбому..."
                value={vm.note}
                onChange={(e) => vm.setNote(e.target.value)}
              />
            </div>

            <label className="checkbox-group">
              <input
                type="checkbox"
                checked={vm.isFavorite}
                onChange={(e) => vm.setIsFavorite(e.target.checked)}
              />
              <span>Відзначити як улюблений реліз ★</span>
            </label>

            <div className="btn-group">
              <button type="submit" className="btn btn-primary">
                Зберегти до каталогу
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={vm.resetFormCommand}
              >
                Очистити
              </button>
            </div>
          </form>
        </section>

        {/* Права колонка: Живе прев'ю картки */}
        <aside className="panel sticky-side-panel">
          <div className="panel-header">
            <h2>Попередній перегляд</h2>
            {vm.coverUrl && (
              <button
                type="button"
                className="reset-filters-btn"
                onClick={vm.clearCoverCommand}
              >
                Прибрати обкладинку
              </button>
            )}
          </div>
          <p className="panel-subtitle mb-16">
            Так картка релізу виглядатиме у вашій фонотеці після збереження:
          </p>
          <ReleaseCard release={vm.previewRelease} isPreview />

          <div className="custom-cover-box">
            <label className="btn btn-secondary btn-small cover-upload-label">
              ↑ Завантажити власну обкладинку
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) vm.uploadCustomCoverCommand(file);
                  e.target.value = '';
                }}
              />
            </label>
            {vm.errors.cover && <span className="error-text">{vm.errors.cover}</span>}
          </div>
        </aside>
      </div>
    </div>
  );
}