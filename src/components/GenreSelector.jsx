import { useState, useMemo } from 'react';
import { DEFAULT_GENRES } from '../models/ReleaseModel';

export default function GenreSelector({ selectedGenres, onChange, error }) {
  const [createdCustomGenres, setCreatedCustomGenres] = useState([]);
  const [customInput, setCustomInput] = useState('');

  const extraGenres = useMemo(() => {
    const combined = [...createdCustomGenres];
    for (const genre of selectedGenres) {
      if (
        !DEFAULT_GENRES.includes(genre) &&
        !combined.some((g) => g.toLowerCase() === genre.toLowerCase())
      ) {
        combined.push(genre);
      }
    }
    return combined;
  }, [createdCustomGenres, selectedGenres]);

  const toggleGenre = (genre) => {
    if (selectedGenres.includes(genre)) {
      onChange(selectedGenres.filter((g) => g !== genre));
    } else {
      onChange([...selectedGenres, genre]);
    }
  };

  const handleAddCustom = () => {
    const trimmed = customInput.trim();
    if (!trimmed) return;

    const allExisting = [...DEFAULT_GENRES, ...extraGenres];
    const alreadyExists = allExisting.some(
      (g) => g.toLowerCase() === trimmed.toLowerCase()
    );

    if (!alreadyExists) {
      setCreatedCustomGenres((prev) => [...prev, trimmed]);
    }

    if (!selectedGenres.some((g) => g.toLowerCase() === trimmed.toLowerCase())) {
      onChange([...selectedGenres, trimmed]);
    }

    setCustomInput('');
  };

  const handleRemoveCustom = (e, genreToRemove) => {
    e.stopPropagation();
    setCreatedCustomGenres((prev) => prev.filter((g) => g !== genreToRemove));
    onChange(selectedGenres.filter((g) => g !== genreToRemove));
  };

  return (
    <div className="form-group">
      <label>Жанри та теги *</label>
      <div className="genres-selector">
        {DEFAULT_GENRES.map((genre) => {
          const isSelected = selectedGenres.includes(genre);
          return (
            <button
              key={genre}
              type="button"
              className={`genre-chip ${isSelected ? 'selected' : ''}`}
              onClick={() => toggleGenre(genre)}
            >
              {isSelected ? `✓ ${genre}` : genre}
            </button>
          );
        })}

        {extraGenres.map((genre) => {
          const isSelected = selectedGenres.includes(genre);
          return (
            <button
              key={genre}
              type="button"
              className={`genre-chip ${isSelected ? 'selected' : ''}`}
              onClick={() => toggleGenre(genre)}
            >
              <span>{isSelected ? `✓ ${genre}` : genre}</span>
              <span
                role="button"
                tabIndex={0}
                className="tag-remove-btn"
                title="Видалити тег"
                aria-label={`Видалити тег ${genre}`}
                onClick={(e) => handleRemoveCustom(e, genre)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleRemoveCustom(e, genre);
                  }
                }}
              >
                ×
              </span>
            </button>
          );
        })}
      </div>

      <div className="custom-genre-row">
        <input
          type="text"
          placeholder="Свій тег..."
          value={customInput}
          onChange={(e) => setCustomInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddCustom();
            }
          }}
        />
        <button
          type="button"
          className="btn btn-secondary btn-small"
          onClick={handleAddCustom}
        >
          + Тег
        </button>
      </div>

      {error && <span className="error-text">{error}</span>}
    </div>
  );
}