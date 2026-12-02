import Dexie from 'dexie';

export const db = new Dexie('SoundVaultDB');

db.version(1).stores({
  releases: '++id, title, author, year, status, rating, isFavorite, createdAt'
});

export async function ensureDatabaseSeeded() {
  return Promise.resolve();
}