import { TZDateMini } from '@date-fns/tz';

export const eventTimeZone = 'Europe/Vilnius';

export function eventDayBounds(day) {
  const [year, month, date] = day.split('-').map(Number);

  return {
    from: new TZDateMini(year, month - 1, date, eventTimeZone).toISOString(),
    to: new TZDateMini(year, month - 1, date + 1, eventTimeZone).toISOString(),
  };
}

const eventDate = new Intl.DateTimeFormat('lt-LT', {
  dateStyle: 'long',
  timeStyle: 'short',
  timeZone: eventTimeZone,
});

export function formatEventDate(value) {
  return eventDate.format(new Date(value));
}

export function eventTimeToUtc(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!match) throw new Error('Įveskite galiojantį renginio laiką.');

  const [year, month, day, hour, minute] = match.slice(1).map(Number);
  const date = new TZDateMini(year, month - 1, day, hour, minute, eventTimeZone);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day
    || date.getHours() !== hour || date.getMinutes() !== minute) {
    throw new Error('Pasirinktas laikas Lietuvos laiku neegzistuoja. Pasirinkite kitą laiką.');
  }
  return date.toISOString();
}
