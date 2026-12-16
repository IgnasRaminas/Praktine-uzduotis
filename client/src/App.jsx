import { useEffect, useState } from 'react';
import heroImage from './assets/city-evening.webp';
import { fetchPublicEvents } from './api.js';
import { EventCard } from './EventCard.jsx';

function SiteHeader() {
  return (
    <header className="site-header page-width">
      <a className="site-title" href="/">
        <span className="site-title__mark" aria-hidden="true" />
        Miesto renginiai
      </a>
      <nav aria-label="Pagrindinė navigacija">
        <a className="nav-link" href="#renginiai">Renginiai</a>
      </nav>
    </header>
  );
}

function Hero() {
  return (
    <section className="hero page-width" aria-labelledby="page-title">
      <div className="hero__copy">
        <h1 id="page-title">Kas vyksta mieste?</h1>
        <p>Rask, kur nueiti šįvakar ar savaitgalį.</p>
        <a className="button" href="#renginiai">
          Peržiūrėti renginius <span aria-hidden="true">↓</span>
        </a>
      </div>
      <img
        className="hero__image"
        src={heroImage}
        alt=""
        width="1536"
        height="1024"
        fetchPriority="high"
      />
    </section>
  );
}

function EventList() {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ status: 'loading', events: [] });

  useEffect(() => {
    const controller = new AbortController();

    async function loadEvents() {
      try {
        const events = await fetchPublicEvents(controller.signal);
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
  }, [attempt]);

  function retry() {
    setResult({ status: 'loading', events: [] });
    setAttempt((previous) => previous + 1);
  }

  return (
    <section id="renginiai" className="events page-width" aria-labelledby="events-title">
      <h2 id="events-title" tabIndex={-1}>Renginių kalendorius</h2>

      {result.status === 'loading' && (
        <p className="event-notice" role="status">Įkeliami renginiai…</p>
      )}

      {result.status === 'error' && (
        <div className="event-notice">
          <p role="alert">Renginių nepavyko įkelti.</p>
          <button className="button" type="button" onClick={retry}>Bandyti dar kartą</button>
        </div>
      )}

      {result.status === 'ready' && (
        result.events.length > 0
          ? (
            <div className="event-grid">
              {result.events.map((event) => <EventCard key={event.id} event={event} />)}
            </div>
          )
          : <p className="event-notice" role="status">Šiuo metu renginių nėra.</p>
      )}
    </section>
  );
}

export function App() {
  return (
    <>
      <a className="skip-link" href="#events-title">Pereiti prie renginių</a>
      <SiteHeader />
      <main>
        <Hero />
        <EventList />
      </main>
    </>
  );
}
