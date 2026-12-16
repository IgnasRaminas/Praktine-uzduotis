import { useState } from 'react';
import { ratePublicEvent } from './api.js';
import { eventTimeZone } from './event-time.js';

const eventDate = new Intl.DateTimeFormat('lt-LT', {
  dateStyle: 'long',
  timeStyle: 'short',
  timeZone: eventTimeZone,
});

export function EventCard({ event }) {
  const [ratingCount, setRatingCount] = useState(event.ratingCount);
  const [ratingError, setRatingError] = useState(false);

  async function rate() {
    setRatingError(false);
    try {
      const total = await ratePublicEvent(event.id);
      setRatingCount((previous) => Math.max(previous, total));
    } catch {
      setRatingError(true);
    }
  }

  return (
    <article className="event-card">
      <div className="event-card__image">
        <img src={event.photoPath} alt="" loading="lazy" decoding="async" />
      </div>
      <div className="event-card__body">
        <div className="event-card__heading">
          <div>
            <p className="event-card__category">{event.categoryName}</p>
            <h3>{event.title}</h3>
          </div>
          <div className="event-rating">
            <span className="event-rating__count" aria-live="polite">
              <span className="visually-hidden">Įvertinimų skaičius </span>
              {Math.max(event.ratingCount, ratingCount)}
            </span>
            <button type="button" className="event-rating__button" aria-label={`Įvertinti renginį ${event.title}`} onClick={rate}>
              <span aria-hidden="true">★</span>
            </button>
          </div>
        </div>
        {ratingError && <p className="event-card__rating-error" role="status">Įvertinimo išsaugoti nepavyko.</p>}
        <dl className="event-card__details">
          <div>
            <dt>Laikas</dt>
            <dd><time dateTime={event.startsAt}>{eventDate.format(new Date(event.startsAt))}</time></dd>
          </div>
          <div>
            <dt>Vieta</dt>
            <dd>{event.location}</dd>
          </div>
        </dl>
      </div>
    </article>
  );
}
