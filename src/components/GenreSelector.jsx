import { useState } from 'react';
import { DEFAULT_GENRES } from '../models/ReleaseModel';

export default function GenreSelector({ selectedGenres, onChange, error }) {
  const [customGenres, setCustomGenres] = useState(() =>
    selectedGenres.filter((g) => !DEFAULT_GENRES.includes(g))
  );
  const [customInput, setCustomInput] = useState('');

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

    const allExisting = [...DEFAULT_GENRES, ...customGenres];
    const alreadyExists = allExisting.some(
      (g) => g.toLowerCase() === trimmed.toLowerCase()
    );

    if (!alreadyExists) {
      setCustomGenres([...customGenres, trimmed]);
    }

    if (!selectedGenres.some((g) => g.toLowerCase() === trimmed.toLowerCase())) {
      onChange([...selectedGenres, trimmed]);
    }

    setCustomInput('');
  };

  const handleRemoveCustom = (e, genreToRemove) => {
    e.stopPropagation();
    setCustomGenres(customGenres.filter((g) => g !== genreToRemove));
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

        {customGenres.map((genre) => {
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
                className="tag-remove-btn"
                title="Видалити власний тег"
                onClick={(e) => handleRemoveCustom(e, genre)}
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