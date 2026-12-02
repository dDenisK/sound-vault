export default function RatingSlider({ value, onChange, label = 'Особиста оцінка' }) {
  const numericValue = Number(value);
  const sliderPercent = ((numericValue - 1) / 9) * 100;

  return (
    <div className="form-group">
      <div className="range-header">
        <label htmlFor="rating-slider">{label}</label>
        <span className="rating-value">{numericValue.toFixed(1)} / 10</span>
      </div>
      <input
        id="rating-slider"
        type="range"
        min="1"
        max="10"
        step="0.1"
        value={numericValue}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{
          background: `linear-gradient(to right, var(--accent-amber) 0%, var(--accent-amber) ${sliderPercent}%, var(--bg-input) ${sliderPercent}%, var(--bg-input) 100%)`
        }}
      />
    </div>
  );
}