import { createHash } from 'node:crypto';
import { getDatabasePool, withTransaction } from '../database/pool.js';

const eventColumns = `e.id, e.user_id AS authorId, e.category_id AS categoryId, e.title,
  DATE_FORMAT(e.starts_at, '%Y-%m-%dT%H:%i:%sZ') AS startsAt,
  e.location, e.photo_path AS photoPath, e.status`;

function eventVersion({ id, authorId, categoryId, title, startsAt, location, photoPath, status }) {
  const values = [id, authorId, categoryId, title, startsAt, location, photoPath, status];
  return createHash('sha256').update(JSON.stringify(values)).digest('hex');
}

export async function listEventsForModeration() {
  const [events] = await getDatabasePool().query(
    `SELECT ${eventColumns}, c.name AS categoryName, u.email AS authorEmail
     FROM events AS e
     JOIN categories AS c ON c.id = e.category_id
     JOIN users AS u ON u.id = e.user_id
     ORDER BY (e.status = 'pending') DESC, e.id DESC`,
  );

  return events.map((event) => ({ ...event, version: eventVersion(event) }));
}

export async function changeEventStatus(eventId, status, version) {
  return withTransaction(async (connection) => {
    const [[current]] = await connection.execute(
      `SELECT ${eventColumns} FROM events AS e WHERE e.id = ? FOR UPDATE`,
      [eventId],
    );
    if (!current) {
      return null;
    }

    const currentVersion = eventVersion(current);
    if (current.status === status) {
      return { event: { id: eventId, status, version: currentVersion } };
    }

    if (currentVersion !== version) {
      return { conflict: true };
    }

    await connection.execute('UPDATE events SET status = ? WHERE id = ?', [status, eventId]);
    return { event: { id: eventId, status, version: eventVersion({ ...current, status }) } };
  });
}
