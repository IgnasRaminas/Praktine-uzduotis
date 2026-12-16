import { useEffect, useState } from 'react';
import { getCurrentUser, logIn, logOut, register, sessionExpiredEvent } from './api.js';
import { OwnedEvents } from './OwnedEvents.jsx';
import { AdminDirectory } from './AdminDirectory.jsx';
import { AdminEvents } from './AdminEvents.jsx';

export function AdminPage() {
  const [session, setSession] = useState({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [registering, setRegistering] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    getCurrentUser(controller.signal).then(
      (user) => {
        if (!controller.signal.aborted) setSession({ status: 'ready', user });
      },
      () => {
        if (!controller.signal.aborted) setSession({ status: 'error' });
      },
    );
    return () => controller.abort();
  }, [attempt]);

  useEffect(() => {
    if (!session.user) return;

    function expireSession() {
      setSession({ status: 'ready', user: null });
      setRegistering(false);
      setError('');
      setNotice('Sesija baigėsi. Prisijunkite iš naujo.');
    }

    window.addEventListener(sessionExpiredEvent, expireSession);
    return () => window.removeEventListener(sessionExpiredEvent, expireSession);
  }, [session.user]);

  function switchForm() {
    setRegistering(!registering);
    setError('');
    setNotice('');
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;

    const fields = new FormData(event.currentTarget);
    const credentials = { email, password: fields.get('password') };
    setBusy(true);
    setError('');
    setNotice('');

    try {
      if (registering) {
        const user = await register(credentials);
        setEmail(user.email);
        setRegistering(false);
        setNotice('Paskyra sukurta. Dabar galite prisijungti.');
      } else {
        const user = await logIn(credentials);
        setSession({ status: 'ready', user });
      }
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await logOut();
      setSession({ status: 'ready', user: null });
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="account page-width" id="account-title">
      {session.status === 'loading' && <p role="status">Tikrinama sesija…</p>}
      {session.status === 'error' && (
        <>
          <p role="alert">Nepavyko patikrinti sesijos.</p>
          <button className="button" type="button" onClick={() => {
            setSession({ status: 'loading' });
            setAttempt((previous) => previous + 1);
          }}>Bandyti dar kartą</button>
        </>
      )}
      {session.user && (
        <section className="account-panel">
          <h1>{session.user.role === 'admin' ? 'Administravimas' : 'Mano paskyra'}</h1>
          <p>Prisijungta kaip <strong>{session.user.email}</strong>.</p>
          <nav className="account-navigation" aria-label="Paskyros skiltys">
            {session.user.role === 'admin' ? (
              <>
                <a href="#admin-events">Renginių moderavimas</a>
                <a href="#admin-directory">Kategorijos ir naudotojai</a>
              </>
            ) : (
              <>
                <a href="#create-event">Renginio forma</a>
                <a href="#owned-events">Mano renginiai</a>
              </>
            )}
          </nav>
          <button className="button" type="button" onClick={signOut} disabled={busy}>Atsijungti</button>
        </section>
      )}
      {session.status === 'ready' && !session.user && (
        <section className="account-panel">
          <h1>{registering ? 'Registracija' : 'Prisijungimas'}</h1>
          {notice && <p role="status">{notice}</p>}
          <form className="account-form" key={String(registering)} onSubmit={submit}>
            <label>
              El. paštas
              <input name="email" type="email" autoComplete="email" value={email}
                onChange={(event) => setEmail(event.target.value)} required disabled={busy} />
            </label>
            <label>
              Slaptažodis
              <input name="password" type="password" required disabled={busy}
                autoComplete={registering ? 'new-password' : 'current-password'}
                aria-describedby={registering ? 'password-hint' : undefined} />
            </label>
            {registering && <p className="account-hint" id="password-hint">15–128 simbolių.</p>}
            <button className="button" type="submit" disabled={busy}>
              {registering ? 'Registruotis' : 'Prisijungti'}
            </button>
          </form>
          <button className="text-button" type="button" onClick={switchForm} disabled={busy}>
            {registering ? 'Grįžti į prisijungimą' : 'Sukurti paskyrą'}
          </button>
        </section>
      )}
      {session.user?.role === 'user' && <OwnedEvents />}
      {session.user?.role === 'admin' && <><AdminEvents /><div id="admin-directory"><AdminDirectory /></div></>}
      {error && <p className="account-error" role="alert">{error}</p>}
    </main>
  );
}
