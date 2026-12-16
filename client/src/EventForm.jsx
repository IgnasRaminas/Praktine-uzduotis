import { useState } from 'react';
import { eventTimeToUtc } from './event-time.js';

export function EventForm({ categories, onSave }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    if (busy) return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    setBusy(true);
    setError('');
    try {
      fields.set('startsAt', eventTimeToUtc(fields.get('startsAt')));
      await onSave(fields);
      form.reset();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="account-form event-form" onSubmit={submit}>
      <fieldset disabled={busy || categories.length === 0}>
        <label>Pavadinimas<input name="title" required maxLength={160} /></label>
        <label>
          Kategorija
          <select name="categoryId" defaultValue="" required>
            <option value="" disabled>Pasirinkite kategoriją</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </label>
        <label>Pradžia Lietuvos laiku<input name="startsAt" type="datetime-local" required /></label>
        <label>Vieta<input name="location" required maxLength={200} /></label>
        <label>Nuotrauka<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required /></label>
        <button className="button" type="submit">{busy ? 'Saugoma…' : 'Pateikti renginį'}</button>
      </fieldset>
      {categories.length === 0 && <p role="status">Renginius galėsite pateikti, kai administratorius pridės kategoriją.</p>}
      {error && <p className="workspace-error" role="alert">{error}</p>}
    </form>
  );
}
