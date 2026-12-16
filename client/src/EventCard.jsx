const eventDate = new Intl.DateTimeFormat('lt-LT', {
  dateStyle: 'long',
  timeStyle: 'short',
  timeZone: 'Europe/Vilnius',
});

export function EventCard({ event }) {
  return (
    <article className="event-card">
      <div className="event-card__image">
        <img src={event.photoPath} alt="" loading="lazy" decoding="async" />
      </div>
      <div className="event-card__body">
        <p className="event-card__category">{event.categoryName}</p>
        <h3>{event.title}</h3>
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
