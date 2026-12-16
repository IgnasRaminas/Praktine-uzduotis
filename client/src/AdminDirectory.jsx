import { useEffect, useState } from 'react';
import { blockAdminUser, createAdminCategory, fetchAdminCategories, fetchAdminUsers } from './api.js';

export function AdminDirectory() {
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);
  const [savingCategory, setSavingCategory] = useState(false);
  const [blocking, setBlocking] = useState(null);
  const [categoryError, setCategoryError] = useState('');
  const [categoryNotice, setCategoryNotice] = useState('');
  const [userError, setUserError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([fetchAdminCategories(controller.signal), fetchAdminUsers(controller.signal)]).then(
      ([availableCategories, accounts]) => {
        if (controller.signal.aborted) return;
        setCategories(availableCategories);
        setUsers(accounts);
        setStatus('ready');
      },
      () => {
        if (!controller.signal.aborted) setStatus('error');
      },
    );
    return () => controller.abort();
  }, [attempt]);

  async function addCategory(event) {
    event.preventDefault();
    if (savingCategory) return;

    const form = event.currentTarget;
    const name = new FormData(form).get('name');
    setSavingCategory(true);
    setCategoryError('');
    setCategoryNotice('');
    try {
      const category = await createAdminCategory(name);
      setCategories((current) => [...current, category].sort((a, b) => a.name.localeCompare(b.name, 'lt')));
      form.reset();
      setCategoryNotice('Kategorija pridėta.');
    } catch (error) {
      setCategoryError(error.message);
    } finally {
      setSavingCategory(false);
    }
  }

  async function block(user) {
    if (blocking !== null || !window.confirm(`Užblokuoti naudotoją ${user.email}?`)) return;

    setBlocking(user.id);
    setUserError('');
    try {
      const updated = await blockAdminUser(user.id);
      setUsers((current) => current.map((account) => account.id === updated.id ? updated : account));
    } catch (error) {
      setUserError(error.message);
    } finally {
      setBlocking(null);
    }
  }

  if (status === 'loading') return <p role="status">Įkeliamos kategorijos ir naudotojai…</p>;
  if (status === 'error') {
    return (
      <div className="account-panel">
        <p role="alert">Nepavyko įkelti kategorijų arba naudotojų.</p>
        <button className="button" type="button" onClick={() => {
          setStatus('loading');
          setAttempt((previous) => previous + 1);
        }}>Bandyti dar kartą</button>
      </div>
    );
  }

  return (
    <div className="event-workspace">
      <section className="account-panel workspace-panel" aria-labelledby="admin-categories">
        <h2 id="admin-categories">Kategorijos</h2>
        <form className="account-form" onSubmit={addCategory}>
          <label>Kategorijos pavadinimas<input name="name" required maxLength={100} disabled={savingCategory} /></label>
          <button className="button" type="submit" disabled={savingCategory}>{savingCategory ? 'Saugoma…' : 'Pridėti kategoriją'}</button>
        </form>
        {categoryNotice && <p role="status">{categoryNotice}</p>}
        {categoryError && <p className="workspace-error" role="alert">{categoryError}</p>}
        {categories.length ? (
          <ul className="admin-list">
            {categories.map((category) => <li key={category.id}>{category.name}</li>)}
          </ul>
        ) : <p>Kategorijų dar nėra.</p>}
      </section>
      <section className="account-panel workspace-panel" aria-labelledby="admin-users">
        <h2 id="admin-users">Naudotojai</h2>
        {userError && <p className="workspace-error" role="alert">{userError}</p>}
        {users.length ? (
          <ul className="admin-list">
            {users.map((user) => (
              <li key={user.id}>
                <span>{user.email}</span>
                {user.isBlocked
                  ? <strong className="workspace-error">Užblokuotas</strong>
                  : <button className="text-button" type="button" disabled={blocking !== null} onClick={() => block(user)}>
                    {blocking === user.id ? 'Blokuojama…' : 'Užblokuoti'}
                  </button>}
              </li>
            ))}
          </ul>
        ) : <p>Registruotų naudotojų dar nėra.</p>}
      </section>
    </div>
  );
}
