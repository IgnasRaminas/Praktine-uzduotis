import { getDatabasePool } from '../database/pool.js';

export async function insertEvent(userId, event, photo) {
  const connection = await getDatabasePool().getConnection();

  try {
    await connection.beginTransaction();
    const [result] = await connection.execute(
      `INSERT INTO events (user_id, category_id, title, starts_at, location, photo_path)
       SELECT id, ?, ?, ?, ?, ?
       FROM users
       WHERE id = ? AND is_blocked = FALSE
       FOR SHARE`,
      [event.categoryId, event.title, event.startsAt, event.location, event.photoPath, userId],
    );

    if (result.affectedRows === 0) {
      await connection.commit();
      return null;
    }

    await connection.execute(
      'INSERT INTO event_photos (id, event_id, contents) VALUES (UUID_TO_BIN(?), ?, ?)',
      [photo.id, result.insertId, photo.contents],
    );
    await connection.commit();

    return result.insertId;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
