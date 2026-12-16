import { getDatabasePool, withTransaction } from '../database/pool.js';

const eventSummaryColumns = `e.id, e.title, e.category_id AS categoryId, c.name AS categoryName,
  DATE_FORMAT(e.starts_at, '%Y-%m-%dT%H:%i:%sZ') AS startsAt,
  e.location, e.photo_path AS photoPath`;

async function insertPhoto(connection, eventId, photo) {
  await connection.execute(
    'INSERT INTO event_photos (id, event_id, contents) VALUES (UUID_TO_BIN(?), ?, ?)',
    [photo.id, eventId, photo.contents],
  );
}

async function hasActiveOwner(connection, userId) {
  const [[user]] = await connection.execute(
    'SELECT id FROM users WHERE id = ? AND is_blocked = FALSE FOR SHARE',
    [userId],
  );

  return Boolean(user);
}

export async function insertEvent(userId, event, photo) {
  return withTransaction(async (connection) => {
    const [result] = await connection.execute(
      `INSERT INTO events (user_id, category_id, title, starts_at, location, photo_path)
       SELECT id, ?, ?, ?, ?, ?
       FROM users
       WHERE id = ? AND is_blocked = FALSE
       FOR SHARE`,
      [event.categoryId, event.title, event.startsAt, event.location, photo.path, userId],
    );

    if (result.affectedRows === 0) {
      return null;
    }

    await insertPhoto(connection, result.insertId, photo);
    return result.insertId;
  });
}

export async function listPublicEvents({ categoryId, from, to }) {
  const conditions = ["e.status = 'approved'"];
  const values = [];

  if (categoryId !== null) {
    conditions.push('e.category_id = ?');
    values.push(categoryId);
  }
  if (from !== null) {
    conditions.push('e.starts_at >= ?');
    values.push(from);
  }
  if (to !== null) {
    conditions.push('e.starts_at < ?');
    values.push(to);
  }

  const [events] = await getDatabasePool().execute(
    `SELECT ${eventSummaryColumns},
            (SELECT COUNT(*) FROM event_ratings AS r WHERE r.event_id = e.id) AS ratingCount
     FROM events AS e
     JOIN categories AS c ON c.id = e.category_id
     WHERE ${conditions.join(' AND ')}
     ORDER BY e.starts_at, e.id`,
    values,
  );

  return events;
}

export async function listOwnedEvents(userId) {
  const [events] = await getDatabasePool().execute(
    `SELECT ${eventSummaryColumns}, e.status
     FROM events AS e
     JOIN categories AS c ON c.id = e.category_id
     WHERE e.user_id = ?
     ORDER BY e.starts_at DESC, e.id DESC`,
    [userId],
  );

  return events;
}

export async function updateOwnedEvent(userId, eventId, event, photo) {
  return withTransaction(async (connection) => {
    if (!await hasActiveOwner(connection, userId)) {
      return null;
    }

    const [[current]] = await connection.execute(
      `SELECT title, category_id AS categoryId, CAST(starts_at AS CHAR) AS startsAt,
              location, photo_path AS photoPath, status
       FROM events
       WHERE id = ? AND user_id = ?
       FOR UPDATE`,
      [eventId, userId],
    );
    if (!current) {
      return null;
    }

    const changed = photo || current.title !== event.title || current.categoryId !== event.categoryId
      || current.startsAt !== event.startsAt || current.location !== event.location;
    if (!changed) {
      return { id: eventId, status: current.status };
    }

    const status = current.status === 'approved' ? 'pending' : current.status;
    await connection.execute(
      `UPDATE events
       SET category_id = ?, title = ?, starts_at = ?, location = ?, photo_path = ?, status = ?
       WHERE id = ?`,
      [event.categoryId, event.title, event.startsAt, event.location, photo?.path ?? current.photoPath, status, eventId],
    );

    if (photo) {
      await connection.execute('DELETE FROM event_photos WHERE event_id = ?', [eventId]);
      await insertPhoto(connection, eventId, photo);
    }

    return { id: eventId, status };
  });
}

export async function deleteOwnedEvent(userId, eventId) {
  return withTransaction(async (connection) => {
    if (!await hasActiveOwner(connection, userId)) {
      return false;
    }

    const [result] = await connection.execute(
      'DELETE FROM events WHERE id = ? AND user_id = ?',
      [eventId, userId],
    );

    return result.affectedRows === 1;
  });
}

export async function findVisibleEventPhoto(photoId, user) {
  const [[photo]] = await getDatabasePool().execute(
    `SELECT p.contents
     FROM event_photos AS p
     JOIN events AS e ON e.id = p.event_id
     WHERE p.id = UUID_TO_BIN(?) AND (e.status = 'approved' OR e.user_id = ? OR ?)`,
    [photoId, user?.id ?? null, user?.role === 'admin'],
  );

  return photo?.contents ?? null;
}

export async function recordEventRating(eventId) {
  return withTransaction(async (connection) => {
    const [[event]] = await connection.execute(
      "SELECT id FROM events WHERE id = ? AND status = 'approved' FOR UPDATE",
      [eventId],
    );
    if (!event) {
      return null;
    }

    await connection.execute('INSERT INTO event_ratings (event_id) VALUES (?)', [eventId]);
    const [[{ ratingCount }]] = await connection.execute(
      'SELECT COUNT(*) AS ratingCount FROM event_ratings WHERE event_id = ?',
      [eventId],
    );

    return ratingCount;
  });
}
