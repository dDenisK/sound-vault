import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReleaseStore } from '../services/ReleaseContext';

export default function AboutPage() {
  const { releases, exportBackup, importBackup, clearCatalog } = useReleaseStore();
  const fileInputRef = useRef(null);
  const [storageMessage, setStorageMessage] = useState('');

  const handleExportJson = async () => {
    const jsonString = await exportBackup();
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `soundvault-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setStorageMessage(`Експортовано ${releases.length} записів у JSON-файл.`);
  };

  const handleImportFile = async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  if (
    releases.length > 0 &&
    !window.confirm(
      `Імпорт замінить усі поточні записи в каталозі (${releases.length} шт.). Продовжити?`
    )
  ) {
    e.target.value = '';
    return;
  }

  try {
    const text = await file.text();
    const importedCount = await importBackup(text);
    setStorageMessage(`Успішно відновлено ${importedCount} записів у IndexedDB.`);
  } catch (err) {
    setStorageMessage(`Помилка імпорту: ${err.message}`);
  } finally {
    e.target.value = '';
  }
};

  const handleResetDemo = async () => {
  if (releases.length === 0) {
    setStorageMessage('Каталог уже порожній.');
    return;
  }

  const confirmed = window.confirm(
    `Ви впевнені, що хочете повністю очистити каталог (${releases.length} записів)?`
  );
  if (!confirmed) return;

  await clearCatalog();
  setStorageMessage('Каталог повністю очищено. База даних IndexedDB готова до нових записів.');
};

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="panel-header">
          <h2>Про проєкт SoundVault</h2>
          <span className="panel-hint">COLOPHON // v5.0</span>
        </div>

        <p className="about-lead">
          <strong>SoundVault</strong> — персональний аудіофільський каталог та
          трекер музичних релізів, створений у естетиці вінілового шоуруму та
          музичної журналістики.
        </p>

        <div className="about-grid">
          <div className="about-card">
            <h3>Архітектура MVVM</h3>
            <p>
              Логіка застосунку розділена на 4 рівні: <strong>Model</strong>{' '}
              (схема даних та валідація), <strong>Services &amp; DB</strong>{' '}
              (IndexedDB через Dexie.js, LocalStorage та REST API MusicBrainz і iTunes Search),{' '}
              <strong>ViewModel</strong> (кастомні хуки бізнес-логіки) та{' '}
              <strong>View</strong> (декларативні сторінки інтерфейсу).
            </p>
          </div>

          <div className="about-card">
            <h3>Технологічний стек</h3>
            <p>
              React 19, Vite, React Router DOM, IndexedDB (Dexie.js), Web Storage
              API (LocalStorage), Fetch/JSONP REST API (MusicBrainz, iTunes Search, Cover Art Archive) та сучасний
              CSS3 (Custom Properties, Grid, Flexbox).
            </p>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2>Керування локальним сховищем</h2>
            <p className="panel-subtitle">
              Дані зберігаються локально у браузерній БД IndexedDB (SoundVaultDB) та
              зберігаються після закриття вкладки
            </p>
          </div>
          <span className="panel-hint">DEXIE // INDEXEDDB</span>
        </div>

        <div className="btn-group">
          <button
            type="button"
            className="btn btn-primary btn-small"
            onClick={handleExportJson}
          >
            ↓ Експорт резервної копії (.json)
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-small"
            onClick={() => fileInputRef.current?.click()}
          >
            ↑ Імпорт із файлу (.json)
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-small"
            onClick={handleResetDemo}
          >
            Скинути каталог
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            style={{ display: 'none' }}
            onChange={handleImportFile}
          />
        </div>

        {storageMessage && <p className="storage-feedback">{storageMessage}</p>}
      </section>

      <section className="panel">
        <div className="panel-header">
          <h2>Дорожня карта розвитку</h2>
          <span className="panel-hint">ROADMAP // COMPLETED</span>
        </div>

        <div className="roadmap-list">
          <div className="roadmap-item done">
            <span className="roadmap-badge">Етап 1 · Завершено</span>
            <div>
              <strong>Базовий UI та модель даних</strong>
              <p>
                Розробка дизайн-системи, інтерактивної форми з мультижанровістю,
                валідацією та живим пошуком по фонотеці.
              </p>
            </div>
          </div>

          <div className="roadmap-item done">
            <span className="roadmap-badge">Етап 2 · Завершено</span>
            <div>
              <strong>Багатосторінковість та архітектура MVVM</strong>
              <p>
                Маршрутизація через React Router (Дашборд, Фонотека, Додавання,
                Деталі/Редагування, Про проєкт), виділення ViewModel-хуків та
                повноцінні CRUD-операції.
              </p>
            </div>
          </div>

          <div className="roadmap-item done">
            <span className="roadmap-badge">Етап 3 · Завершено</span>
            <div>
              <strong>Локальне зберігання даних (IndexedDB + LocalStorage)</strong>
              <p>
                Постійне збереження каталогу у браузерній БД через Dexie.js,
                резервне копіювання у JSON та збереження налаштувань теми й
                сортування у LocalStorage.
              </p>
            </div>
          </div>

          <div className="roadmap-item done">
            <span className="roadmap-badge">Етап 4 · Завершено</span>
            <div>
              <strong>Інтеграція з мережевими REST API</strong>
              <p>
                Одночасний пошук альбомів у MusicBrainz та iTunes Search API з
                об'єднанням і ранжуванням результатів, автозаповнення метаданих
                форми та завантаження реальних обкладинок релізів (iTunes,
                Cover Art Archive).
              </p>
            </div>
          </div>
        </div>

        <div className="mt-20">
          <Link to="/library" className="btn btn-primary">
            Перейти до фонотеки
          </Link>
        </div>
      </section>
    </div>
  );
}