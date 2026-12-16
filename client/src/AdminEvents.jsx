import { useEffect, useState } from 'react';
import { fetchAdminEvents, updateAdminEventStatus } from './api.js';
import { formatEventDate } from './event-time.js';
import { eventStatusLabels } from './event-status.js';

export function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [stale, setStale] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    fetchAdminEvents(controller.signal).then(
      (items) => {
        if (controller.signal.aborted) return;
        setEvents(items);
        setStatus('ready');
      },
      () => {
        if (!controller.signal.aborted) setStatus('error');
      },
    );
    return () => controller.abort();
  }, [attempt]);

  function refresh() {
    setStatus('loading');
    setError('');
    setStale(false);
    setAttempt((previous) => previous + 1);
  }

  async function moderate(event, nextStatus) {
    if (saving || stale) return;
    if (nextStatus === 'blocked' && !window.confirm(`Užblokuoti renginį „${event.title}“?`)) return;

    setSaving(true);
    setError('');
    setNotice('');
    try {
      await updateAdminEventStatus(event.id, nextStatus, event.version);
      setNotice(nextStatus === 'approved' ? 'Renginys patvirtintas.' : 'Renginys užblokuotas.');
      refresh();
    } catch (failure) {
      setError(failure.message);
      if (failure.status === 409 || failure.status === 404) setStale(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="account-panel workspace-panel admin-events" aria-labelledby="admin-events">
      <h2 id="admin-events">Renginių moderavimas</h2>
      {notice && <p role="status">{notice}</p>}
      {error && <p className="workspace-error" role="alert">{error}</p>}
      {status === 'loading' && <p role="status">Įkeliami renginiai…</p>}
      {status === 'error' && <p role="alert">Nepavyko įkelti renginių sąrašo.</p>}
      {(status === 'error' || stale) && (
        <button className="button" type="button" onClick={refresh}>Atnaujinti sąrašą</button>
      )}
      {status === 'ready' && (
        events.length ? (
          <ul className="owned-event-list moderation-list">
            {events.map((event) => (
              <li key={event.id}>
                <img src={event.photoPath} alt="" loading="lazy" />
                <div>
                  <h3>{event.title}</h3>
                  <p>{event.categoryName} · {event.location}</p>
                  <time dateTime={event.startsAt}>{formatEventDate(event.startsAt)}</time>
                  <p>Autorius: {event.authorEmail}</p>
                  <p className="owned-event-status">{eventStatusLabels[event.status]}</p>
                  <div className="owned-event-actions">
                    {event.status !== 'approved' && (
                      <button className="button" type="button" disabled={saving || stale} onClick={() => moderate(event, 'approved')}>Patvirtinti</button>
                    )}
                    {event.status !== 'blocked' && (
                      <button className="text-button workspace-error" type="button" disabled={saving || stale} onClick={() => moderate(event, 'blocked')}>Užblokuoti</button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : <p>Renginių dar nėra.</p>
      )}
    </section>
  );
}
