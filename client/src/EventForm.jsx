import { useState } from 'react';
import { eventTimeInput, eventTimeToUtc } from './event-time.js';

export function EventForm({ categories, onSave, eventToEdit, onCancel, disabled = false }) {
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
      fields.set('startsAt', eventTimeToUtc(fields.get('startsAt'), eventToEdit?.startsAt));
      if (!fields.get('photo')?.name) fields.delete('photo');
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
      <fieldset disabled={busy || disabled || categories.length === 0}>
        <label>Pavadinimas<input name="title" defaultValue={eventToEdit?.title} required maxLength={160} /></label>
        <label>
          Kategorija
          <select name="categoryId" defaultValue={eventToEdit?.categoryId ?? ''} required>
            <option value="" disabled>Pasirinkite kategoriją</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </label>
        <label>Pradžia Lietuvos laiku<input name="startsAt" type="datetime-local" step="1" defaultValue={eventToEdit ? eventTimeInput(eventToEdit.startsAt) : ''} required /></label>
        <label>Vieta<input name="location" defaultValue={eventToEdit?.location} required maxLength={200} /></label>
        <label>{eventToEdit ? 'Nauja nuotrauka (pasirinktinai)' : 'Nuotrauka'}<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required={!eventToEdit} /></label>
        <button className="button" type="submit">{busy ? 'Saugoma…' : eventToEdit ? 'Išsaugoti pakeitimus' : 'Pateikti renginį'}</button>
      </fieldset>
      {eventToEdit && <button className="text-button" type="button" disabled={busy} onClick={onCancel}>Atšaukti redagavimą</button>}
      {categories.length === 0 && <p role="status">Renginius galėsite pateikti, kai administratorius pridės kategoriją.</p>}
      {error && <p className="workspace-error" role="alert">{error}</p>}
    </form>
  );
}
