import { db } from './db';
import { createRelease, validateRelease } from '../models/ReleaseModel';

class ReleaseStoreService {
  async getAll() {
    try {
      return await db.releases.orderBy('id').reverse().toArray();
    } catch (error) {
      throw new Error(`Помилка читання бази даних IndexedDB: ${error.message}`, {
        cause: error
      });
    }
  }

  async getById(id) {
    try {
      const numericId = Number(id);
      if (!Number.isFinite(numericId)) return null;
      return (await db.releases.get(numericId)) || null;
    } catch (error) {
      throw new Error(`Помилка отримання запису: ${error.message}`, {
        cause: error
      });
    }
  }

  async add(formData) {
    const validation = validateRelease(formData);
    if (!validation.isValid) {
      const firstError = Object.values(validation.errors)[0];
      throw new Error(firstError || 'Некоректні дані релізу');
    }

    try {
      const release = createRelease(formData);
      const releaseWithoutId = { ...release };
      delete releaseWithoutId.id;
      const newId = await db.releases.add(releaseWithoutId);
      return await db.releases.get(newId);
    } catch (error) {
      throw new Error(`Не вдалося зберегти реліз у IndexedDB: ${error.message}`, {
        cause: error
      });
    }
  }

  async update(id, updatedData) {
    try {
      const numericId = Number(id);
      const existing = await db.releases.get(numericId);
      if (!existing) return null;

      const candidate = {
        ...existing,
        ...updatedData,
        createdAt: existing.createdAt
      };

      const validation = validateRelease(candidate);
      if (!validation.isValid) {
        const firstError = Object.values(validation.errors)[0];
        throw new Error(firstError || 'Некоректні дані при оновленні');
      }

      const merged = createRelease(candidate, numericId);
      await db.releases.put(merged);
      return merged;
    } catch (error) {
      throw new Error(`Не вдалося оновити реліз: ${error.message}`, {
        cause: error
      });
    }
  }

  async remove(id) {
    try {
      const numericId = Number(id);
      await db.releases.delete(numericId);
      return true;
    } catch (error) {
      throw new Error(`Не вдалося видалити реліз: ${error.message}`, {
        cause: error
      });
    }
  }

  async toggleFavorite(id) {
    try {
      const numericId = Number(id);
      const existing = await db.releases.get(numericId);
      if (!existing) return null;

      const updated = { ...existing, isFavorite: !existing.isFavorite };
      await db.releases.update(numericId, { isFavorite: updated.isFavorite });
      return updated;
    } catch (error) {
      throw new Error(`Не вдалося оновити статус улюбленого: ${error.message}`, {
        cause: error
      });
    }
  }

  async exportToJson() {
    const all = await this.getAll();
    return JSON.stringify(all, null, 2);
  }

  async importFromJson(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!Array.isArray(parsed)) {
      throw new Error('Некоректний формат файлу резервної копії (очікується масив)');
    }

    const sanitized = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const prepared = createRelease(item);
      const validation = validateRelease(prepared);
      if (validation.isValid) {
        const clean = { ...prepared };
        delete clean.id;
        sanitized.push(clean);
      }
    }

    if (parsed.length > 0 && sanitized.length === 0) {
      throw new Error('Жоден запис у файлі не пройшов перевірку валідності');
    }

    const chronological = [...sanitized].reverse();

    try {
      await db.transaction('rw', db.releases, async () => {
        await db.releases.clear();
        if (chronological.length > 0) {
          await db.releases.bulkAdd(chronological);
        }
      });
    } catch (error) {
      throw new Error(`Помилка транзакції імпорту IndexedDB: ${error.message}`, {
        cause: error
      });
    }

    return chronological.length;
  }

  async clearCatalog() {
    try {
      await db.releases.clear();
    } catch (error) {
      throw new Error(`Не вдалося очистити каталог: ${error.message}`, {
        cause: error
      });
    }
  }
}

export const releaseStoreService = new ReleaseStoreService();