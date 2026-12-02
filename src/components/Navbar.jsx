import { NavLink, Link } from 'react-router-dom';
import { useReleaseStore } from '../services/ReleaseContext';

export default function Navbar() {
  const { releases, theme, toggleTheme } = useReleaseStore();

  return (
    <header className="app-header">
      <Link to="/" className="brand-block brand-link">
        <div className="vinyl-logo" aria-hidden="true" />
        <div>
          <h1>SoundVault</h1>
          <p className="app-subtitle">Персональний аудіофільський каталог релізів</p>
        </div>
      </Link>

      <div className="header-controls">
        <nav className="main-nav" aria-label="Головна навігація">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
          >
            Дашборд
          </NavLink>
          <NavLink
            to="/library"
            className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
          >
            Фонотека
          </NavLink>
          <NavLink
            to="/add"
            className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
          >
            + Додати реліз
          </NavLink>
          <NavLink
            to="/about"
            className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
          >
            Про проєкт
          </NavLink>
        </nav>

        <button
          type="button"
          className="theme-toggle-btn"
          onClick={toggleTheme}
          title="Перемкнути тему інтерфейсу (зберігається в LocalStorage)"
        >
          {theme === 'dark' ? '☀ Світла' : '☾ Темна'}
        </button>

        <span className="session-badge">У фонотеці: {releases.length}</span>
      </div>
    </header>
  );
}