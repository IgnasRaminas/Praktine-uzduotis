import { useEffect, useState } from 'react';
import { createOwnedEvent, deleteOwnedEvent, editOwnedEvent, fetchEventCategories, fetchOwnedEvents } from './api.js';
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
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteError, setDeleteError] = useState('');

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

  function refreshEvents() {
    setLoadStatus('loading');
    setAttempt((previous) => previous + 1);
  }

  async function saveEvent(fields) {
    if (editing) {
      await editOwnedEvent(editing.id, fields);
      setEditing(null);
      setNotice('Renginio pakeitimai išsaugoti.');
    } else {
      await createOwnedEvent(fields);
      setNotice('Renginys pateiktas ir laukia patvirtinimo.');
    }
    refreshEvents();
  }

  async function removeEvent(event) {
    if (deleting !== null || !window.confirm(`Ištrinti renginį „${event.title}“?`)) return;

    setDeleting(event.id);
    setDeleteError('');
    try {
      await deleteOwnedEvent(event.id);
      setEvents((current) => current.filter(({ id }) => id !== event.id));
      setNotice('Renginys ištrintas.');
    } catch (error) {
      setDeleteError(error.message);
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="event-workspace">
      <section className="account-panel workspace-panel" aria-labelledby="create-event">
        <h2 id="create-event">{editing ? 'Redaguoti renginį' : 'Naujas renginys'}</h2>
        {notice && <p role="status">{notice}</p>}
        {loadStatus === 'ready' && <EventForm key={editing?.id ?? 'new'} categories={categories} eventToEdit={editing} onSave={saveEvent} onCancel={() => setEditing(null)} disabled={deleting !== null} />}
      </section>
      <section className="account-panel workspace-panel" aria-labelledby="owned-events">
        <h2 id="owned-events">Mano renginiai</h2>
        {deleteError && <p className="workspace-error" role="alert">{deleteError}</p>}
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
                  {editing === null && (
                    <div className="owned-event-actions">
                      <button type="button" className="text-button" disabled={deleting !== null} onClick={() => {
                        setNotice('');
                        setEditing(event);
                        document.getElementById('create-event')?.scrollIntoView();
                      }}>Redaguoti</button>
                      <button type="button" className="text-button workspace-error" disabled={deleting !== null} onClick={() => removeEvent(event)}>
                        {deleting === event.id ? 'Trinama…' : 'Ištrinti'}
                      </button>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : <p>Savo renginių dar nepateikėte.</p>)}
      </section>
    </div>
  );
}
