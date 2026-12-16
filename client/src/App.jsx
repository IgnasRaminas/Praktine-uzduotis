import heroImage from './assets/city-evening.webp';
import { EventList } from './EventList.jsx';
import { AdminPage } from './AdminPage.jsx';

function SiteHeader() {
  return (
    <header className="site-header page-width">
      <a className="site-title" href="/">
        <span className="site-title__mark" aria-hidden="true" />
        Miesto renginiai
      </a>
      <nav aria-label="Pagrindinė navigacija">
        <a className="nav-link" href="/#renginiai">Renginiai</a>
        <a className="nav-link" href="/admin">Paskyra</a>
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

export function App() {
  const isAdminPage = /^\/admin\/?$/.test(window.location.pathname);

  return (
    <>
      <a className="skip-link" href={isAdminPage ? '#account-title' : '#events-title'}>Pereiti prie turinio</a>
      <SiteHeader />
      {isAdminPage ? <AdminPage /> : (
        <main>
          <Hero />
          <EventList />
        </main>
      )}
    </>
  );
}
