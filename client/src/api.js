import { eventDayBounds } from './event-time.js';

async function requestJson(path, options) {
  const response = await fetch(path, options);
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const error = new Error(body?.error?.message ?? 'Užklausos įvykdyti nepavyko.');
    error.status = response.status;
    throw error;
  }
  return response.status === 204 ? null : response.json();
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

export async function getCurrentUser(signal) {
  try {
    const { user } = await requestJson('/api/auth/me', { signal });
    return user;
  } catch (error) {
    if (error.status === 401) return null;
    throw error;
  }
}

async function submitCredentials(action, credentials) {
  const { user } = await requestJson(`/api/auth/${action}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  });
  return user;
}

export function register(credentials) {
  return submitCredentials('register', credentials);
}

export function logIn(credentials) {
  return submitCredentials('login', credentials);
}

export function logOut() {
  return requestJson('/api/auth/logout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
}

export const sessionExpiredEvent = 'session-expired';

async function requestPrivateJson(path, options) {
  try {
    return await requestJson(path, options);
  } catch (error) {
    if (error.status === 401 && !options?.signal?.aborted) {
      window.dispatchEvent(new Event(sessionExpiredEvent));
    }
    throw error;
  }
}

export async function fetchOwnedEvents(signal) {
  const { events } = await requestPrivateJson('/api/events/mine', { signal });
  return events;
}

function sendEvent(path, method, fields) {
  return requestPrivateJson(path, {
    method,
    headers: { 'X-Requested-With': 'XMLHttpRequest' },
    body: fields,
  });
}

export function createOwnedEvent(fields) {
  return sendEvent('/api/events', 'POST', fields);
}

export function editOwnedEvent(id, fields) {
  return sendEvent(`/api/events/${id}`, 'PUT', fields);
}

export function deleteOwnedEvent(id) {
  return requestPrivateJson(`/api/events/${id}`, { method: 'DELETE' });
}

export async function fetchAdminCategories(signal) {
  const { categories } = await requestPrivateJson('/api/admin/categories', { signal });
  return categories;
}

export async function createAdminCategory(name) {
  const { category } = await requestPrivateJson('/api/admin/categories', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  });
  return category;
}

export async function fetchAdminUsers(signal) {
  const { users } = await requestPrivateJson('/api/admin/users', { signal });
  return users;
}

export async function blockAdminUser(id) {
  const { user } = await requestPrivateJson(`/api/admin/users/${id}/block`, { method: 'PUT' });
  return user;
}

export async function fetchAdminEvents(signal) {
  const { events } = await requestPrivateJson('/api/admin/events', { signal });
  return events;
}

export function updateAdminEventStatus(id, status, version) {
  return requestPrivateJson(`/api/admin/events/${id}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status, version }),
  });
}
