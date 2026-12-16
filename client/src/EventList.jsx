import { useEffect, useState } from 'react';
import { fetchPublicEvents } from './api.js';
import { EventCard } from './EventCard.jsx';
import { emptyEventFilters, EventFilters } from './EventFilters.jsx';

export function EventList() {
  const [filters, setFilters] = useState(emptyEventFilters);
  const [result, setResult] = useState({ status: 'loading', events: [] });

  useEffect(() => {
    const controller = new AbortController();

    async function loadEvents() {
      try {
        const events = await fetchPublicEvents(filters, controller.signal);
        if (!controller.signal.aborted) {
          setResult({ status: 'ready', events });
        }
      } catch {
        if (!controller.signal.aborted) {
          setResult({ status: 'error', events: [] });
        }
      }
    }

    loadEvents();
    return () => controller.abort();
  }, [filters]);

  function search(nextFilters) {
    setResult({ status: 'loading', events: [] });
    setFilters({ ...nextFilters });
  }

  const emptyMessage = filters.categoryId || filters.day
    ? 'Pagal šiuos filtrus renginių nerasta.'
    : 'Šiuo metu renginių nėra.';

  return (
    <section id="renginiai" className="events page-width" aria-labelledby="events-title">
      <h2 id="events-title" tabIndex={-1}>Renginių kalendorius</h2>
      <EventFilters onSearch={search} />

      {result.status === 'loading' && (
        <p className="event-notice" role="status">Įkeliami renginiai…</p>
      )}

      {result.status === 'error' && (
        <div className="event-notice">
          <p role="alert">Renginių nepavyko įkelti.</p>
          <button className="button" type="button" onClick={() => search(filters)}>Bandyti dar kartą</button>
        </div>
      )}

      {result.status === 'ready' && (
        result.events.length > 0
          ? (
            <div className="event-grid">
              {result.events.map((event) => <EventCard key={event.id} event={event} />)}
            </div>
          )
          : <p className="event-notice" role="status">{emptyMessage}</p>
      )}
    </section>
  );
}
