// How dates are written (Settings → Look → Dates). The tablet's own language
// isn't used for this: the skin shows the order you picked, everywhere.

export type DateFormat = 'dmy' | 'mdy' | 'ymd';

/** Missing or unknown = day first. */
export function parseDateFormat(raw: unknown): DateFormat {
  return raw === 'mdy' || raw === 'ymd' ? raw : 'dmy';
}

export const DATE_FORMATS: readonly { value: DateFormat; label: string }[] = [
  { value: 'dmy', label: 'DD/MM/YYYY' },
  { value: 'mdy', label: 'MM/DD/YYYY' },
  { value: 'ymd', label: 'YYYY/MM/DD' },
];

function toDate(when: string | Date | null | undefined): Date | null {
  if (!when) return null;
  const d = new Date(when);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** The local calendar day in the chosen order, or null without a (valid) date. */
export function formatDate(when: string | Date | null | undefined, format: DateFormat): string | null {
  const d = toDate(when);
  if (!d) return null;
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = String(d.getFullYear()).padStart(4, '0');
  if (format === 'mdy') return `${month}/${day}/${year}`;
  if (format === 'ymd') return `${year}/${month}/${day}`;
  return `${day}/${month}/${year}`;
}

/** "Tue 29/12/2026, 8:14 am": weekday and time as the tablet writes them. Empty without a date. */
export function formatDateTime(when: string | Date | null | undefined, format: DateFormat): string {
  const d = toDate(when);
  if (!d) return '';
  const weekday = d.toLocaleDateString(undefined, { weekday: 'short' });
  const time = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  return `${weekday} ${formatDate(d, format)}, ${time}`;
}

/**
 * The local calendar day as a date input holds it (YYYY-MM-DD), '' without one.
 * Not a slice of the ISO text: that's the UTC day, the day before or after
 * east/west of it.
 */
export function dateInputValue(when: string | Date | null | undefined): string {
  const d = toDate(when);
  return d ? (formatDate(d, 'ymd') ?? '').replaceAll('/', '-') : '';
}

/** A date input's value → noon that day, local, so it can't slip a day; null when empty. */
export function fromDateInput(value: string): Date | null {
  return value ? toDate(`${value}T12:00:00`) : null;
}
