import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAuthorInitials, getStatusBadgeClass } from '../models/ReleaseModel';

export default function ReleaseCard({
  release,
  onDelete,
  onToggleFavorite,
  isPreview = false
}) {
  const navigate = useNavigate();
  const [coverFailed, setCoverFailed] = useState(false);

  useEffect(() => {
    setCoverFailed(false);
  }, [release.coverUrl]);

  const handleCardClick = () => {
    if (!isPreview) {
      navigate(`/release/${release.id}`);
    }
  };

  const showCover = Boolean(release.coverUrl) && !coverFailed;

  return (
    <article
      className={`release-card ${release.isFavorite ? 'favorite' : ''} ${
        !isPreview ? 'clickable' : ''
      }`}
      onClick={handleCardClick}
    >
      <div className="release-card-left">
        {showCover ? (
          <img
            src={release.coverUrl}
            alt={`Обкладинка ${release.title}`}
            className="release-cover-img"
            onError={() => setCoverFailed(true)}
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
        <div className="card-actions" onClick={(e) => e.stopPropagation()}>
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
              onClick={() => onDelete(release.id)}
            >
              Видалити
            </button>
          )}
        </div>
      )}
    </article>
  );
}