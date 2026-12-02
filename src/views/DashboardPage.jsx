import { useDashboardViewModel } from '../viewmodels/useDashboardViewModel';
import ReleaseCard from '../components/ReleaseCard';

export default function DashboardPage() {
  const {
    stats,
    inRotationReleases,
    recentReleases,
    openLibraryCommand,
    openAddReleaseCommand,
    toggleFavoriteCommand
  } = useDashboardViewModel();

  return (
    <div className="page-stack">
      {/* Привітальний банер та швидкі дії */}
      <section className="panel hero-panel">
        <div className="hero-content">
          <span className="panel-hint">DASHBOARD // OVERVIEW</span>
          <h2>Вітаємо у SoundVault</h2>
          <p className="hero-description">
            Ваш персональний вініловий шоурум та аудіофільський трекер релізів.
            Оцінюйте альбоми, формуйте чергу прослуховування та аналізуйте власну
            колекцію.
          </p>
        </div>

        <div className="hero-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={openAddReleaseCommand}
          >
            + Додати новий реліз
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={openLibraryCommand}
          >
            Відкрити фонотеку →
          </button>
        </div>
      </section>

      {/* Bento KPI-картки */}
      <section className="kpi-grid" aria-label="Статистика фонотеки">
        <div className="panel kpi-card">
          <span className="kpi-label">Усього релізів</span>
          <strong className="kpi-value">{stats.total}</strong>
          <span className="kpi-sub">Улюблених: ★ {stats.favoritesCount}</span>
        </div>

        <div className="panel kpi-card">
          <span className="kpi-label">Середня оцінка</span>
          <strong className="kpi-value accent">{stats.averageRating} / 10</strong>
          <span className="kpi-sub">
            {stats.listenedCount > 0
            ? `На основі ${stats.listenedCount} прослуханих`
            : 'Немає прослуханих релізів'}
          </span>
        </div>

        <div className="panel kpi-card">
          <span className="kpi-label">Зараз у ротації</span>
          <strong className="kpi-value rotation">{stats.inRotationCount}</strong>
          <span className="kpi-sub">
            У черзі: {stats.inQueueCount} · Прослухано: {stats.listenedCount}
          </span>
        </div>

        <div className="panel kpi-card">
          <span className="kpi-label">Провідний жанр</span>
          <strong className="kpi-value genre-title">{stats.topGenre}</strong>
          <span className="kpi-sub">Найчастіший тег у каталозі</span>
        </div>
      </section>

      {/* Дві колонки: Зараз у ротації + Останні додані */}
      <div className="dashboard-columns">
        <section className="panel">
          <div className="panel-header">
            <h2>Зараз у ротації</h2>
            <span className="panel-hint">ON ROTATION</span>
          </div>

          {inRotationReleases.length === 0 ? (
            <div className="empty-state">
              Наразі немає релізів зі статусом «У ротації».
            </div>
          ) : (
            <div className="cards-stack">
              {inRotationReleases.map((item) => (
                <ReleaseCard
                  key={item.id}
                  release={item}
                  onToggleFavorite={toggleFavoriteCommand}
                />
              ))}
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2>Останні записи</h2>
            <span className="panel-hint">RECENT // ARCHIVE</span>
          </div>

          {recentReleases.length === 0 ? (
            <div className="empty-state">Каталог ще порожній.</div>
          ) : (
            <div className="cards-stack">
              {recentReleases.map((item) => (
                <ReleaseCard
                  key={item.id}
                  release={item}
                  onToggleFavorite={toggleFavoriteCommand}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}