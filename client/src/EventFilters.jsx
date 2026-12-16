import { useEffect, useState } from 'react';
import { fetchEventCategories } from './api.js';

export const emptyEventFilters = { categoryId: '', day: '' };

export function EventFilters({ onSearch }) {
  const [filters, setFilters] = useState(emptyEventFilters);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ status: 'loading', categories: [] });

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      try {
        const categories = await fetchEventCategories(controller.signal);
        if (!controller.signal.aborted) {
          setResult({ status: 'ready', categories });
        }
      } catch {
        if (!controller.signal.aborted) {
          setResult({ status: 'error', categories: [] });
        }
      }
    }

    loadCategories();
    return () => controller.abort();
  }, [attempt]);

  function search(event) {
    event.preventDefault();
    onSearch(filters);
  }

  function clear() {
    setFilters(emptyEventFilters);
    onSearch(emptyEventFilters);
  }

  function retryCategories() {
    setResult({ status: 'loading', categories: [] });
    setAttempt((previous) => previous + 1);
  }

  return (
    <form className="event-filters" aria-label="Renginių paieška" onSubmit={search}>
      <label>
        Kategorija
        <select
          name="categoryId"
          value={filters.categoryId}
          onChange={(event) => setFilters({ ...filters, categoryId: event.target.value })}
          disabled={result.status !== 'ready'}
        >
          <option value="">Visos kategorijos</option>
          {result.categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
        </select>
      </label>
      <label>
        Renginio diena
        <input
          type="date"
          name="day"
          min="1000-01-02"
          max="9999-12-30"
          value={filters.day}
          onChange={(event) => setFilters({ ...filters, day: event.target.value })}
        />
      </label>
      <div className="event-filters__actions">
        <button className="button" type="submit">Ieškoti</button>
        {(filters.categoryId || filters.day) && (
          <button className="text-button" type="button" onClick={clear}>Išvalyti filtrus</button>
        )}
      </div>
      {result.status === 'error' && (
        <div className="event-filters__error">
          <span role="status">Kategorijų nepavyko įkelti.</span>
          <button className="text-button" type="button" onClick={retryCategories}>Bandyti dar kartą</button>
        </div>
      )}
    </form>
  );
}
