import { eventDayBounds } from './event-time.js';

async function requestJson(path, options) {
  const response = await fetch(path, options);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
}

export async function fetchPublicEvents({ categoryId, day }, signal) {
  const query = new URLSearchParams(day ? eventDayBounds(day) : {});
  if (categoryId) {
    query.set('categoryId', categoryId);
  }

  const path = query.size ? `/api/events?${query}` : '/api/events';
  const { events } = await requestJson(path, { signal });
  return events;
}

export async function fetchEventCategories(signal) {
  const { categories } = await requestJson('/api/events/categories', { signal });
  return categories;
}

export async function ratePublicEvent(eventId) {
  const { ratingCount } = await requestJson(`/api/events/${eventId}/ratings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  });
  return ratingCount;
}
