import { useState} from 'react';
import { Link } from 'react-router-dom';
import {
  CURRENT_YEAR,
  RELEASE_STATUSES,
  getAuthorInitials,
  getStatusBadgeClass
} from '../models/ReleaseModel';
import { useReleaseDetailsViewModel } from '../viewmodels/useReleaseDetailsViewModel';
import { useReleaseFormViewModel } from '../viewmodels/useReleaseFormViewModel';
import GenreSelector from '../components/GenreSelector';
import RatingSlider from '../components/RatingSlider';

function EditReleaseForm({ release, onSave, onCancel }) {
  const vm = useReleaseFormViewModel({
    initialData: release,
    onSubmitSuccess: onSave
  });

  return (
    <section className="panel">
      <div className="panel-header">
        <h2>Редагування релізу</h2>
        <span className="panel-hint">UPDATE // ID #{release.id}</span>
      </div>

      <form onSubmit={vm.submitCommand} noValidate>
        <div className="form-group">
          <label htmlFor="edit-title">Назва релізу *</label>
          <input
            id="edit-title"
            type="text"
            value={vm.title}
            onChange={(e) => vm.setTitle(e.target.value)}
            className={vm.errors.title ? 'input-error' : ''}
          />
          {vm.errors.title && <span className="error-text">{vm.errors.title}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="edit-author">Автор *</label>
          <input
            id="edit-author"
            type="text"
            value={vm.author}
            onChange={(e) => vm.setAuthor(e.target.value)}
            className={vm.errors.author ? 'input-error' : ''}
          />
          {vm.errors.author && <span className="error-text">{vm.errors.author}</span>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="edit-year">Рік виходу</label>
            <input
              id="edit-year"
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
            <label htmlFor="edit-status">Статус прослуховування</label>
            <select
              id="edit-status"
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
          <label htmlFor="edit-note">Нотатка / враження</label>
          <textarea
            id="edit-note"
            rows="3"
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
            Зберегти зміни
          </button>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Скасувати
          </button>
        </div>
      </form>
    </section>
  );
}

export default function ReleaseDetailsPage() {
  const {
    release,
    isLoading,
    isEditing,
    goBackCommand,
    startEditCommand,
    cancelEditCommand,
    saveChangesCommand,
    changeStatusCommand,
    toggleFavoriteCommand,
    deleteReleaseCommand
  } = useReleaseDetailsViewModel();

  const [failedCoverUrl, setFailedCoverUrl] = useState(null);

  if (isLoading) {
    return (
      <section className="panel empty-state">
        <p>Завантаження даних релізу...</p>
      </section>
    );
  }

  if (!release) {
    return (
      <section className="panel empty-state">
        <h2>Реліз не знайдено</h2>
        <p className="mt-8 mb-16">
          Можливо, цей запис було видалено або вказано некоректний ідентифікатор.
        </p>
        <Link to="/library" className="btn btn-primary">
          Повернутися до фонотеки
        </Link>
      </section>
    );
  }

  const showCover = Boolean(release.coverUrl) && failedCoverUrl !== release.coverUrl;

  return (
    <div className="page-stack">
      <div className="page-top-bar">
        <button
          type="button"
          className="btn btn-secondary btn-small"
          onClick={goBackCommand}
        >
          ← Назад
        </button>
        <span className="panel-hint">RELEASE RECORD // #{release.id}</span>
      </div>

      {isEditing ? (
        <EditReleaseForm
          release={release}
          onSave={saveChangesCommand}
          onCancel={cancelEditCommand}
        />
      ) : (
        <section className="panel details-panel">
          <div className="details-layout">
            {/* Велика обкладинка або вінілова платівка */}
            <div className="details-cover-box">
              {showCover ? (
                <img
                  src={release.coverUrl}
                  alt={`Обкладинка ${release.title}`}
                  className="details-cover-img"
                  onError={() => setFailedCoverUrl(release.coverUrl)}
                />
              ) : (
                <div className="details-vinyl-disc" aria-hidden="true">
                  <div className="details-vinyl-label">
                    {getAuthorInitials(release.author)}
                  </div>
                </div>
              )}
            </div>

            {/* Основні відомості */}
            <div className="details-body">
              <div className="details-header-row">
                <div>
                  <span className="meta-mono">{release.year}</span>
                  <h2 className="details-title">
                    {release.isFavorite && <span className="fav-star">★</span>}
                    {release.title}
                  </h2>
                  <p className="details-author">{release.author}</p>
                </div>

                <div className="details-rating-box">
                  <span className="details-rating-label">ОЦІНКА</span>
                  <strong className="details-rating-score">
                    {release.rating.toFixed(1)}
                    <span>/10</span>
                  </strong>
                </div>
              </div>

              {/* Швидке перемикання статусу */}
              <div className="details-section">
                <span className="details-section-label">Статус прослуховування:</span>
                <div className="status-switcher">
                  {RELEASE_STATUSES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`status-pill-btn ${
                        release.status === st ? getStatusBadgeClass(st) + ' active' : ''
                      }`}
                      onClick={() => changeStatusCommand(st)}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Жанри */}
              <div className="details-section">
                <span className="details-section-label">Жанри та теги:</span>
                <div className="release-meta">
                  {release.genres.map((g) => (
                    <span key={g} className="meta-genre">
                      {g}
                    </span>
                  ))}
                </div>
              </div>

              {/* Редакційна нотатка */}
              <div className="details-section">
                <span className="details-section-label">Редакційна нотатка:</span>
                {release.note ? (
                  <blockquote className="editorial-quote details-quote">
                    «{release.note}»
                  </blockquote>
                ) : (
                  <p className="text-muted-italic">Нотатка до цього релізу відсутня.</p>
                )}
              </div>

              {/* Дії над релізом */}
              <div className="details-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={startEditCommand}
                >
                  Редагувати реліз
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={toggleFavoriteCommand}
                >
                  {release.isFavorite ? '★ В улюблених' : '☆ Додати в улюблені'}
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={deleteReleaseCommand}
                >
                  Видалити реліз
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}