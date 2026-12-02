import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAuthorInitials, getStatusBadgeClass } from '../models/ReleaseModel';

export default function ReleaseCard({
  release,
  onDelete,
  onToggleFavorite,
  isPreview = false
}) {
  const navigate = useNavigate();
  const [failedUrl, setFailedUrl] = useState(null);

  const handleCardClick = () => {
    if (!isPreview) {
      navigate(`/release/${release.id}`);
    }
  };

  const handleCardKeyDown = (e) => {
    if (!isPreview && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      navigate(`/release/${release.id}`);
    }
  };

  const handleDeleteClick = () => {
    if (!onDelete) return;
    if (window.confirm(`Видалити реліз «${release.title}» (${release.author})?`)) {
      onDelete(release.id);
    }
  };

  const showCover = Boolean(release.coverUrl) && failedUrl !== release.coverUrl;

  return (
    <article
      className={`release-card ${release.isFavorite ? 'favorite' : ''} ${
        !isPreview ? 'clickable' : ''
      }`}
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
      tabIndex={!isPreview ? 0 : undefined}
      role={!isPreview ? 'button' : undefined}
      aria-label={!isPreview ? `Відкрити деталі релізу ${release.title}` : undefined}
    >
      <div className="release-card-left">
        {showCover ? (
          <img
            src={release.coverUrl}
            alt={`Обкладинка ${release.title}`}
            className="release-cover-img"
            onError={() => setFailedUrl(release.coverUrl)}
          />
        ) : (
          <div className="cover-placeholder" aria-hidden="true">
            <div className="vinyl-disc">
              <div className="vinyl-label">{getAuthorInitials(release.author)}</div>
            </div>
          </div>
        )}

        <div className="release-info">
          <div className="release-title">
            {release.isFavorite && <span className="fav-star">★</span>}
            {release.title || 'Назва релізу'}
          </div>
          <div className="release-author">{release.author || 'Автор релізу'}</div>

          <div className="release-meta">
            <span className="meta-mono">{release.year}</span>
            <span className={getStatusBadgeClass(release.status)}>{release.status}</span>
            <span className="meta-rating">{Number(release.rating).toFixed(1)} / 10</span>
            {release.genres.map((g) => (
              <span key={g} className="meta-genre">
                {g}
              </span>
            ))}
          </div>

          {release.note && (
            <blockquote className="editorial-quote">«{release.note}»</blockquote>
          )}
        </div>
      </div>

      {!isPreview && (
        <div
          className="card-actions"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          {onToggleFavorite && (
            <button
              type="button"
              className={`icon-fav-btn ${release.isFavorite ? 'active' : ''}`}
              title={
                release.isFavorite
                  ? 'Прибрати з улюблених'
                  : 'Додати до улюблених'
              }
              onClick={() => onToggleFavorite(release.id)}
            >
              {release.isFavorite ? '★' : '☆'}
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              className="btn btn-danger"
              onClick={handleDeleteClick}
            >
              Видалити
            </button>
          )}
        </div>
      )}
    </article>
  );
}