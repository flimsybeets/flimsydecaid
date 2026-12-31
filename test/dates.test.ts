import { describe, expect, it } from 'vitest';
import { dateInputValue, formatDate, formatDateTime, fromDateInput, parseDateFormat } from '../src/lib/dates';

describe('dates', () => {
  const d = new Date(2026, 2, 9, 8, 5);
  it('writes the day in the chosen order', () => {
    expect(formatDate(d, 'dmy')).toBe('09/03/2026');
    expect(formatDate(d.toISOString(), 'mdy')).toBe('03/09/2026');
    expect(formatDate(d, 'ymd')).toBe('2026/03/09');
    expect(formatDate(null, 'dmy')).toBeNull();
    expect(formatDate('nonsense', 'dmy')).toBeNull();
    expect(formatDateTime(d, 'dmy')).toContain(' 09/03/2026, ');
    expect(formatDateTime('nonsense', 'dmy')).toBe('');
  });
  it('is day first unless another order was picked', () => {
    expect([undefined, 'x', 'dmy', 'mdy', 'ymd'].map(parseDateFormat)).toEqual(['dmy', 'dmy', 'dmy', 'mdy', 'ymd']);
  });
  it('keeps the local day through a date input, early and late', () => {
    expect(dateInputValue(new Date(2026, 2, 9, 0, 10))).toBe('2026-03-09');
    expect(dateInputValue(new Date(2026, 2, 9, 23, 50))).toBe('2026-03-09');
    expect(dateInputValue(null)).toBe('');
    expect(dateInputValue(fromDateInput('2026-03-09'))).toBe('2026-03-09');
    expect(fromDateInput('')).toBeNull();
  });
});
