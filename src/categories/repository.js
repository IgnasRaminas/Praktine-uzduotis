import { getDatabasePool } from '../database/pool.js';

export async function listCategories() {
  const [categories] = await getDatabasePool().query('SELECT id, name FROM categories ORDER BY name');
  return categories;
}

export async function insertCategory(name) {
  try {
    const [result] = await getDatabasePool().execute(
      'INSERT INTO categories (name) VALUES (?)',
      [name],
    );

    return { id: result.insertId, name };
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return null;
    }

    throw error;
  }
}
