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

export function eventTimeToUtc(value, original) {
  if (original && value === eventTimeInput(original)) return original;

  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value);
  if (!match) throw new Error('Įveskite galiojantį renginio laiką.');

  const [year, month, day, hour, minute, second = 0] = match.slice(1).map((part) => part === undefined ? 0 : Number(part));
  const date = new TZDateMini(year, month - 1, day, hour, minute, second, eventTimeZone);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day
    || date.getHours() !== hour || date.getMinutes() !== minute) {
    throw new Error('Pasirinktas laikas Lietuvos laiku neegzistuoja. Pasirinkite kitą laiką.');
  }
  return date.toISOString();
}

export function eventTimeInput(value) {
  const date = new TZDateMini(value, eventTimeZone);
  const twoDigits = (part) => String(part).padStart(2, '0');
  const day = [String(date.getFullYear()).padStart(4, '0'), date.getMonth() + 1, date.getDate()]
    .map(twoDigits).join('-');
  const time = [date.getHours(), date.getMinutes()].map(twoDigits).join(':');
  return date.getSeconds() ? day + 'T' + time + ':' + twoDigits(date.getSeconds()) : day + 'T' + time;
}
