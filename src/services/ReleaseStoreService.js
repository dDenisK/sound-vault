import { db, ensureDatabaseSeeded } from './db';
import { createRelease } from '../models/ReleaseModel';

class ReleaseStoreService {
  async getAll() {
    await ensureDatabaseSeeded();
    return await db.releases.orderBy('id').reverse().toArray();
  }

  async getById(id) {
    await ensureDatabaseSeeded();
    const numericId = Number(id);
    return (await db.releases.get(numericId)) || null;
  }

  async add(formData) {
    await ensureDatabaseSeeded();
    const { id, ...releaseWithoutId } = createRelease(formData);
    const newId = await db.releases.add(releaseWithoutId);
    return await db.releases.get(newId);
  }

  async update(id, updatedData) {
    await ensureDatabaseSeeded();
    const numericId = Number(id);
    const existing = await db.releases.get(numericId);
    if (!existing) return null;

    const merged = createRelease(
      {
        ...existing,
        ...updatedData,
        createdAt: existing.createdAt
      },
      numericId
    );

    await db.releases.put(merged);
    return merged;
  }

  async remove(id) {
    await ensureDatabaseSeeded();
    const numericId = Number(id);
    await db.releases.delete(numericId);
    return true;
  }

  async toggleFavorite(id) {
    await ensureDatabaseSeeded();
    const numericId = Number(id);
    const existing = await db.releases.get(numericId);
    if (!existing) return null;

    const updated = { ...existing, isFavorite: !existing.isFavorite };
    await db.releases.update(numericId, { isFavorite: updated.isFavorite });
    return updated;
  }

  async exportToJson() {
    const all = await this.getAll();
    return JSON.stringify(all, null, 2);
  }

  async importFromJson(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!Array.isArray(parsed)) {
      throw new Error('Некоректний формат файлу резервної копії');
    }

    const sanitized = parsed
      .filter((item) => item && typeof item.title === 'string' && typeof item.author === 'string')
      .map((item) => {
        const { id, ...clean } = createRelease(item);
        return clean;
      });

    await db.transaction('rw', db.releases, async () => {
      await db.releases.clear();
      if (sanitized.length > 0) {
        await db.releases.bulkAdd(sanitized);
      }
    });

    return sanitized.length;
  }

  async resetToDemo() {
    await db.releases.clear();
  }
}

export const releaseStoreService = new ReleaseStoreService();