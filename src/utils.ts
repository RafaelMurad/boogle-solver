/**
 * Utility functions for Tempus
 * Tree-shakeable collection of date utilities
 */

import type { Unit, Interval, DateTimeComponents } from './types.js';
import { Tempus } from './tempus.js';
import { DAYS_IN_MONTHS } from './constants.js';

// ============ Date Validation ============

/**
 * Check if a value is a valid date
 */
export function isValidDate(value: unknown): value is Date {
  return value instanceof Date && !isNaN(value.getTime());
}

/**
 * Check if a year is a leap year
 */
export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Get the number of days in a month
 */
export function getDaysInMonth(year: number, month: number): number {
  if (month === 2 && isLeapYear(year)) {
    return 29;
  }
  return DAYS_IN_MONTHS[month - 1] ?? 31;
}

/**
 * Get the number of days in a year
 */
export function getDaysInYear(year: number): number {
  return isLeapYear(year) ? 366 : 365;
}

/**
 * Check if a date exists (e.g., Feb 30 does not exist)
 */
export function isDateExists(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12) return false;
  if (day < 1) return false;
  return day <= getDaysInMonth(year, month);
}

// ============ Date Manipulation (Functional) ============

/**
 * Add time to a date (functional version)
 */
export function add(
  date: Tempus | Date | string | number,
  amount: number,
  unit: Unit
): Tempus {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.add(amount, unit);
}

/**
 * Subtract time from a date (functional version)
 */
export function subtract(
  date: Tempus | Date | string | number,
  amount: number,
  unit: Unit
): Tempus {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.subtract(amount, unit);
}

/**
 * Get the start of a unit (functional version)
 */
export function startOf(date: Tempus | Date | string | number, unit: Unit): Tempus {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.startOf(unit);
}

/**
 * Get the end of a unit (functional version)
 */
export function endOf(date: Tempus | Date | string | number, unit: Unit): Tempus {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.endOf(unit);
}

/**
 * Get the difference between two dates in a specific unit
 */
export function diff(
  date1: Tempus | Date | string | number,
  date2: Tempus | Date | string | number,
  unit: Unit = 'millisecond'
): number {
  const tempus1 = date1 instanceof Tempus ? date1 : new Tempus(date1);
  const tempus2 = date2 instanceof Tempus ? date2 : new Tempus(date2);
  return tempus1.diffIn(tempus2, unit);
}

// ============ Date Comparison (Functional) ============

/**
 * Check if first date is before second
 */
export function isBefore(
  date1: Tempus | Date | string | number,
  date2: Tempus | Date | string | number
): boolean {
  const tempus1 = date1 instanceof Tempus ? date1 : new Tempus(date1);
  return tempus1.isBefore(date2);
}

/**
 * Check if first date is after second
 */
export function isAfter(
  date1: Tempus | Date | string | number,
  date2: Tempus | Date | string | number
): boolean {
  const tempus1 = date1 instanceof Tempus ? date1 : new Tempus(date1);
  return tempus1.isAfter(date2);
}

/**
 * Check if two dates are equal
 */
export function isEqual(
  date1: Tempus | Date | string | number,
  date2: Tempus | Date | string | number
): boolean {
  const tempus1 = date1 instanceof Tempus ? date1 : new Tempus(date1);
  return tempus1.equals(date2);
}

/**
 * Check if two dates are the same in a specific unit
 */
export function isSame(
  date1: Tempus | Date | string | number,
  date2: Tempus | Date | string | number,
  unit: Unit = 'day'
): boolean {
  const tempus1 = date1 instanceof Tempus ? date1 : new Tempus(date1);
  return tempus1.isSame(date2, unit);
}

/**
 * Get the minimum of multiple dates
 */
export function min(...dates: Array<Tempus | Date | string | number>): Tempus {
  const tempusDates = dates.map(d => (d instanceof Tempus ? d : new Tempus(d)));
  return Tempus.min(...tempusDates);
}

/**
 * Get the maximum of multiple dates
 */
export function max(...dates: Array<Tempus | Date | string | number>): Tempus {
  const tempusDates = dates.map(d => (d instanceof Tempus ? d : new Tempus(d)));
  return Tempus.max(...tempusDates);
}

/**
 * Clamp a date between a minimum and maximum
 */
export function clamp(
  date: Tempus | Date | string | number,
  minDate: Tempus | Date | string | number,
  maxDate: Tempus | Date | string | number
): Tempus {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  const minTempus = minDate instanceof Tempus ? minDate : new Tempus(minDate);
  const maxTempus = maxDate instanceof Tempus ? maxDate : new Tempus(maxDate);

  if (tempus.isBefore(minTempus)) return minTempus;
  if (tempus.isAfter(maxTempus)) return maxTempus;
  return tempus;
}

// ============ Date Queries ============

/**
 * Check if a date is today
 */
export function isToday(date: Tempus | Date | string | number): boolean {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.isToday();
}

/**
 * Check if a date is yesterday
 */
export function isYesterday(date: Tempus | Date | string | number): boolean {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.isYesterday();
}

/**
 * Check if a date is tomorrow
 */
export function isTomorrow(date: Tempus | Date | string | number): boolean {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.isTomorrow();
}

/**
 * Check if a date is in the past
 */
export function isPast(date: Tempus | Date | string | number): boolean {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.isPast();
}

/**
 * Check if a date is in the future
 */
export function isFuture(date: Tempus | Date | string | number): boolean {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.isFuture();
}

/**
 * Check if a date is on a weekend
 */
export function isWeekend(date: Tempus | Date | string | number): boolean {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.isWeekend();
}

/**
 * Check if a date is on a weekday
 */
export function isWeekday(date: Tempus | Date | string | number): boolean {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.isWeekday();
}

// ============ Interval Functions ============

/**
 * Create an interval between two dates
 */
export function interval(
  start: Tempus | Date | string | number,
  end: Tempus | Date | string | number
): Interval {
  const startTempus = start instanceof Tempus ? start : new Tempus(start);
  const endTempus = end instanceof Tempus ? end : new Tempus(end);
  return {
    start: startTempus.toDate(),
    end: endTempus.toDate(),
  };
}

/**
 * Check if a date is within an interval
 */
export function isWithinInterval(
  date: Tempus | Date | string | number,
  { start, end }: Interval
): boolean {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.isBetween(start, end, 'inclusive');
}

/**
 * Check if two intervals overlap
 */
export function areIntervalsOverlapping(interval1: Interval, interval2: Interval): boolean {
  return interval1.start <= interval2.end && interval2.start <= interval1.end;
}

/**
 * Get the intersection of two intervals
 */
export function getIntervalIntersection(
  interval1: Interval,
  interval2: Interval
): Interval | null {
  if (!areIntervalsOverlapping(interval1, interval2)) {
    return null;
  }

  return {
    start: new Date(Math.max(interval1.start.getTime(), interval2.start.getTime())),
    end: new Date(Math.min(interval1.end.getTime(), interval2.end.getTime())),
  };
}

/**
 * Get the duration of an interval in milliseconds
 */
export function getIntervalDuration(int: Interval): number {
  return int.end.getTime() - int.start.getTime();
}

// ============ Range Generation ============

/**
 * Generate an array of dates between start and end
 *
 * @example
 * ```ts
 * import { range } from 'tempus-time/utils';
 *
 * range('2024-01-01', '2024-01-05', 'day');
 * // [Tempus(2024-01-01), Tempus(2024-01-02), ..., Tempus(2024-01-05)]
 * ```
 */
export function range(
  start: Tempus | Date | string | number,
  end: Tempus | Date | string | number,
  step: Unit = 'day',
  stepAmount: number = 1
): Tempus[] {
  const startTempus = start instanceof Tempus ? start : new Tempus(start);
  const endTempus = end instanceof Tempus ? end : new Tempus(end);

  const result: Tempus[] = [];
  let current = startTempus;

  while (current.isBefore(endTempus) || current.equals(endTempus)) {
    result.push(current);
    current = current.add(stepAmount, step);
  }

  return result;
}

/**
 * Generate an array of dates for each day in a month
 */
export function eachDayOfMonth(
  year: number,
  month: number
): Tempus[] {
  const start = new Tempus({ year, month, day: 1 });
  const daysInMonth = getDaysInMonth(year, month);
  const end = new Tempus({ year, month, day: daysInMonth });
  return range(start, end, 'day');
}

/**
 * Generate an array of dates for each day in a week
 */
export function eachDayOfWeek(date: Tempus | Date | string | number): Tempus[] {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  const start = tempus.startOf('week');
  const end = tempus.endOf('week');
  return range(start, end, 'day');
}

/**
 * Generate an array of dates for each day in a year
 */
export function eachDayOfYear(year: number): Tempus[] {
  const start = new Tempus({ year, month: 1, day: 1 });
  const end = new Tempus({ year, month: 12, day: 31 });
  return range(start, end, 'day');
}

// ============ Date Component Getters ============

/**
 * Get the year of a date
 */
export function getYear(date: Tempus | Date | string | number): number {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.year;
}

/**
 * Get the month of a date (1-12)
 */
export function getMonth(date: Tempus | Date | string | number): number {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.month;
}

/**
 * Get the day of month (1-31)
 */
export function getDay(date: Tempus | Date | string | number): number {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.day;
}

/**
 * Get the day of week (0-6, Sunday = 0)
 */
export function getDayOfWeek(date: Tempus | Date | string | number): number {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.dayOfWeek;
}

/**
 * Get the hour (0-23)
 */
export function getHour(date: Tempus | Date | string | number): number {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.hour;
}

/**
 * Get the minute (0-59)
 */
export function getMinute(date: Tempus | Date | string | number): number {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.minute;
}

/**
 * Get the second (0-59)
 */
export function getSecond(date: Tempus | Date | string | number): number {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.second;
}

/**
 * Get the millisecond (0-999)
 */
export function getMillisecond(date: Tempus | Date | string | number): number {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.millisecond;
}

/**
 * Get the quarter (1-4)
 */
export function getQuarter(date: Tempus | Date | string | number): number {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.quarter;
}

/**
 * Get the ISO week number
 */
export function getWeek(date: Tempus | Date | string | number): number {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.week;
}

/**
 * Get the day of year (1-366)
 */
export function getDayOfYear(date: Tempus | Date | string | number): number {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.dayOfYear;
}

// ============ Date Setters ============

/**
 * Set a specific component of a date (returns new Tempus)
 */
export function set(
  date: Tempus | Date | string | number,
  component: keyof DateTimeComponents,
  value: number
): Tempus {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.set(component, value);
}

/**
 * Set multiple components at once (returns new Tempus)
 */
export function setComponents(
  date: Tempus | Date | string | number,
  components: Partial<DateTimeComponents>
): Tempus {
  let tempus = date instanceof Tempus ? date : new Tempus(date);

  for (const [key, value] of Object.entries(components)) {
    if (value !== undefined) {
      tempus = tempus.set(key as keyof DateTimeComponents, value);
    }
  }

  return tempus;
}

// ============ Conversion Utilities ============

/**
 * Convert a date to Unix timestamp (seconds)
 */
export function toUnix(date: Tempus | Date | string | number): number {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.unix;
}

/**
 * Convert a date to milliseconds timestamp
 */
export function toMillis(date: Tempus | Date | string | number): number {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.timestamp;
}

/**
 * Convert a date to native Date object
 */
export function toDate(date: Tempus | Date | string | number): Date {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.toDate();
}

/**
 * Convert a date to ISO string
 */
export function toISOString(date: Tempus | Date | string | number): string {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.toISOString();
}
