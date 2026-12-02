# SoundVault

Персональний аудіофільський каталог та трекер музичних релізів у естетиці вінілового шоуруму та музичної журналістики.

Розроблено в межах циклу лабораторних робіт №1–4 з дисципліни **«Системні інтерфейси та інтерфейси користувача»** (ХНУРЕ, група КІУКІ-23-1).

## Основні можливості

- **Каталог релізів (CRUD):** додавання, перегляд деталей, редагування, видалення із підтвердженням та швидке перемикання статусу (`У черзі`, `У ротації`, `Прослухано`) і позначки улюбленого.
- **Пошук у музичних каталогах (REST API):** паралельний пошук альбомів та EP у **MusicBrainz API** та **iTunes Search API** з дедуплікацією, ранжуванням за релевантністю та завантаженням обкладинок (iTunes 600×600 px та Cover Art Archive).
- **Власні обкладинки:** завантаження зображень із ПК із клієнтським стисненням через HTML5 `<canvas>` (до 480×480 px, JPEG) або автоматичний вініловий плейсхолдер з ініціалами автора.
- **Локальна база даних (IndexedDB):** персистентне зберігання колекції у браузері через **Dexie.js** (`SoundVaultDB`), експорт та валідований імпорт резервних копій у `.json`.
- **Аналітика та фільтрація:** дашборд із KPI-метриками (середня оцінка прослуханих релізів, провідний жанр, статистика статусів), живий пошук, фільтри та персистентне сортування (`LocalStorage`).
- **Дві теми оформлення:** темна вінілова (`Dark Vinyl Mode`) та світла журнальна (`Light Editorial Mode`).

## Технологічний стек

- **Frontend:** React 19, Vite, React Router DOM v7, JavaScript (ES2023+), CSS3 (Custom Properties, Grid, Flexbox)
- **Сховище даних:** IndexedDB (`dexie`), Web Storage API (`localStorage`)
- **Зовнішні API:** MusicBrainz WS/2, iTunes Search API, Cover Art Archive

## Структура проєкту (MVVM)

src/
├── models/       # Схема даних, валідація, дедуплікація та мапінг жанрів (ReleaseModel.js)
├── services/     # IndexedDB (db.js, ReleaseStoreService.js), LocalStorage, MusicApiService.js, ReleaseContext.jsx
├── viewmodels/   # Кастомні хуки бізнес-логіки сторінок (useDashboardViewModel, useLibraryViewModel тощо)
├── components/   # Повторювані UI-компоненти (Navbar, ReleaseCard, GenreSelector, RatingSlider)
└── views/        # Сторінки застосунку (Dashboard, Library, AddRelease, ReleaseDetails, About)

## Локальний запуск
1. Встановлення залежностей
npm install
2. Запуск у режимі розробки
npm run dev
3. Перевірка лінтером та виробнича збірка
npm run lint
npm run build