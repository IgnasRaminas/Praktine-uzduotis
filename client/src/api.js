export async function fetchPublicEvents(signal) {
  const response = await fetch('/api/events', { signal });

  if (!response.ok) {
    throw new Error('Renginių nepavyko įkelti.');
  }

  const { events } = await response.json();
  return events;
}
