import { TZDateMini } from '@date-fns/tz';

export const eventTimeZone = 'Europe/Vilnius';

export function eventDayBounds(day) {
  const [year, month, date] = day.split('-').map(Number);

  return {
    from: new TZDateMini(year, month - 1, date, eventTimeZone).toISOString(),
    to: new TZDateMini(year, month - 1, date + 1, eventTimeZone).toISOString(),
  };
}
