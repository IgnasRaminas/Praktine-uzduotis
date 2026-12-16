import { useEffect, useState } from 'react';
import { createOwnedEvent, fetchEventCategories, fetchOwnedEvents } from './api.js';
import { EventForm } from './EventForm.jsx';
import { formatEventDate } from './event-time.js';

const statusLabels = {
  pending: 'Laukia patvirtinimo',
  approved: 'Patvirtintas',
  blocked: 'Užblokuotas',
};

export function OwnedEvents() {
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadStatus, setLoadStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([fetchOwnedEvents(controller.signal), fetchEventCategories(controller.signal)]).then(
      ([ownedEvents, availableCategories]) => {
        if (controller.signal.aborted) return;
        setEvents(ownedEvents);
        setCategories(availableCategories);
        setLoadStatus('ready');
      },
      () => {
        if (!controller.signal.aborted) setLoadStatus('error');
      },
    );
    return () => controller.abort();
  }, [attempt]);

  async function addEvent(fields) {
    await createOwnedEvent(fields);
    setSaved(true);
    setLoadStatus('loading');
    setAttempt((previous) => previous + 1);
  }

  return (
    <div className="event-workspace">
      <section className="account-panel workspace-panel" aria-labelledby="create-event">
        <h2 id="create-event">Naujas renginys</h2>
        {saved && <p role="status">Renginys pateiktas ir laukia patvirtinimo.</p>}
        {loadStatus === 'ready' && <EventForm categories={categories} onSave={addEvent} />}
      </section>
      <section className="account-panel workspace-panel" aria-labelledby="owned-events">
        <h2 id="owned-events">Mano renginiai</h2>
        {loadStatus === 'loading' && <p role="status">Įkeliami renginiai…</p>}
        {loadStatus === 'error' && (
          <>
            <p role="alert">Nepavyko įkelti renginių arba kategorijų.</p>
            <button type="button" className="button" onClick={() => {
              setLoadStatus('loading');
              setAttempt((previous) => previous + 1);
            }}>Bandyti dar kartą</button>
          </>
        )}
        {loadStatus === 'ready' && (events.length ? (
          <ul className="owned-event-list">
            {events.map((event) => (
              <li key={event.id}>
                <img src={event.photoPath} alt="" loading="lazy" />
                <div>
                  <h3>{event.title}</h3>
                  <p>{event.categoryName} · {event.location}</p>
                  <time dateTime={event.startsAt}>{formatEventDate(event.startsAt)}</time>
                  <p className="owned-event-status">{statusLabels[event.status]}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : <p>Savo renginių dar nepateikėte.</p>)}
      </section>
    </div>
  );
}
