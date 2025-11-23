/**
 * Relative time formatting for Tempus
 * Human-readable "time ago" and "time from now" strings
 */

import type { RelativeTimeOptions } from './types.js';
import { Tempus } from './tempus.js';
import {
  MS_PER_SECOND,
  MS_PER_MINUTE,
  MS_PER_HOUR,
  MS_PER_DAY,
  MS_PER_WEEK,
  MS_PER_MONTH,
  MS_PER_YEAR,
} from './constants.js';

/**
 * Relative time unit thresholds
 */
const THRESHOLDS = [
  { threshold: MS_PER_SECOND * 45, unit: 'second' as const, factor: MS_PER_SECOND },
  { threshold: MS_PER_MINUTE * 45, unit: 'minute' as const, factor: MS_PER_MINUTE },
  { threshold: MS_PER_HOUR * 22, unit: 'hour' as const, factor: MS_PER_HOUR },
  { threshold: MS_PER_DAY * 6, unit: 'day' as const, factor: MS_PER_DAY },
  { threshold: MS_PER_WEEK * 4, unit: 'week' as const, factor: MS_PER_WEEK },
  { threshold: MS_PER_MONTH * 11, unit: 'month' as const, factor: MS_PER_MONTH },
  { threshold: Infinity, unit: 'year' as const, factor: MS_PER_YEAR },
];

type RelativeTimeUnit = 'second' | 'minute' | 'hour' | 'day' | 'week' | 'month' | 'year';

/**
 * Format a date relative to now using Intl.RelativeTimeFormat
 *
 * @example
 * ```ts
 * import { relative } from 'tempus-time/relative';
 * import { Tempus } from 'tempus-time';
 *
 * const yesterday = Tempus.now().subtract(1, 'day');
 * relative(yesterday); // 'yesterday' or '1 day ago'
 *
 * const nextWeek = Tempus.now().add(7, 'day');
 * relative(nextWeek); // 'in 7 days'
 *
 * const twoHoursAgo = Tempus.now().subtract(2, 'hour');
 * relative(twoHoursAgo); // '2 hours ago'
 * ```
 */
export function relative(
  date: Tempus | Date | string | number,
  options: RelativeTimeOptions = {}
): string {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return relativeFrom(tempus, Tempus.now(), options);
}

/**
 * Format a date relative to another date
 *
 * @example
 * ```ts
 * import { relativeFrom } from 'tempus-time/relative';
 * import { Tempus } from 'tempus-time';
 *
 * const date1 = new Tempus('2024-01-15');
 * const date2 = new Tempus('2024-01-10');
 *
 * relativeFrom(date1, date2); // 'in 5 days'
 * relativeFrom(date2, date1); // '5 days ago'
 * ```
 */
export function relativeFrom(
  date: Tempus | Date | string | number,
  baseDate: Tempus | Date | string | number,
  options: RelativeTimeOptions = {}
): string {
  const { locale = 'en', style = 'long', numeric = 'auto' } = options;

  const tempus = date instanceof Tempus ? date : new Tempus(date);
  const baseTempus = baseDate instanceof Tempus ? baseDate : new Tempus(baseDate);

  const diff = tempus.timestamp - baseTempus.timestamp;
  const absDiff = Math.abs(diff);

  // Find the appropriate unit
  let unit: RelativeTimeUnit = 'second';
  let value = 0;

  for (const { threshold, unit: u, factor } of THRESHOLDS) {
    if (absDiff < threshold) {
      unit = u;
      value = Math.round(diff / factor);
      break;
    }
  }

  // Use Intl.RelativeTimeFormat
  const formatter = new Intl.RelativeTimeFormat(locale, { style, numeric });
  return formatter.format(value, unit);
}

/**
 * Get time ago string (always past tense)
 *
 * @example
 * ```ts
 * import { timeAgo } from 'tempus-time/relative';
 *
 * timeAgo(Tempus.now().subtract(5, 'minute')); // '5 minutes ago'
 * timeAgo(Tempus.now().subtract(2, 'hour')); // '2 hours ago'
 * ```
 */
export function timeAgo(
  date: Tempus | Date | string | number,
  options: RelativeTimeOptions = {}
): string {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  const now = Tempus.now();

  // If date is in the future, return the relative time anyway
  return relativeFrom(tempus, now, { ...options, numeric: 'always' });
}

/**
 * Get time from now string (always future tense)
 *
 * @example
 * ```ts
 * import { timeUntil } from 'tempus-time/relative';
 *
 * timeUntil(Tempus.now().add(5, 'minute')); // 'in 5 minutes'
 * timeUntil(Tempus.now().add(2, 'hour')); // 'in 2 hours'
 * ```
 */
export function timeUntil(
  date: Tempus | Date | string | number,
  options: RelativeTimeOptions = {}
): string {
  return relative(date, { ...options, numeric: 'always' });
}

/**
 * Get a calendar-style relative string
 * Returns strings like "Today", "Yesterday", "Tomorrow", or date
 *
 * @example
 * ```ts
 * import { calendar } from 'tempus-time/relative';
 *
 * calendar(Tempus.now()); // 'Today at 10:30 AM'
 * calendar(Tempus.now().subtract(1, 'day')); // 'Yesterday at 10:30 AM'
 * calendar(Tempus.now().add(1, 'day')); // 'Tomorrow at 10:30 AM'
 * calendar(Tempus.now().subtract(3, 'day')); // 'Last Monday at 10:30 AM'
 * calendar(Tempus.now().subtract(10, 'day')); // 'January 5, 2024'
 * ```
 */
export function calendar(
  date: Tempus | Date | string | number,
  options: { locale?: string; includeTime?: boolean } = {}
): string {
  const { locale = 'en-US', includeTime = true } = options;
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  const now = Tempus.now();

  const diffDays = tempus.startOf('day').diffIn(now.startOf('day'), 'day');

  let prefix: string;

  if (diffDays === 0) {
    prefix = 'Today';
  } else if (diffDays === -1) {
    prefix = 'Yesterday';
  } else if (diffDays === 1) {
    prefix = 'Tomorrow';
  } else if (diffDays > 1 && diffDays <= 7) {
    // Next week
    const formatter = new Intl.DateTimeFormat(locale, { weekday: 'long' });
    prefix = formatter.format(tempus.toDate());
  } else if (diffDays < -1 && diffDays >= -7) {
    // Last week
    const formatter = new Intl.DateTimeFormat(locale, { weekday: 'long' });
    prefix = `Last ${formatter.format(tempus.toDate())}`;
  } else {
    // More than a week away - just return the date
    const formatter = new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      ...(includeTime ? { hour: 'numeric', minute: 'numeric' } : {}),
    });
    return formatter.format(tempus.toDate());
  }

  if (includeTime) {
    const timeFormatter = new Intl.DateTimeFormat(locale, {
      hour: 'numeric',
      minute: 'numeric',
    });
    return `${prefix} at ${timeFormatter.format(tempus.toDate())}`;
  }

  return prefix;
}

/**
 * Get a human-readable time difference without "ago" or "in"
 *
 * @example
 * ```ts
 * import { timeDiff } from 'tempus-time/relative';
 *
 * timeDiff(date1, date2); // '5 minutes'
 * timeDiff(date1, date2, { maxUnits: 2 }); // '5 minutes, 30 seconds'
 * ```
 */
export function timeDiff(
  date1: Tempus | Date | string | number,
  date2: Tempus | Date | string | number,
  options: { locale?: string; maxUnits?: number } = {}
): string {
  const { locale = 'en-US', maxUnits = 1 } = options;

  const tempus1 = date1 instanceof Tempus ? date1 : new Tempus(date1);
  const tempus2 = date2 instanceof Tempus ? date2 : new Tempus(date2);

  let diff = Math.abs(tempus1.timestamp - tempus2.timestamp);
  const parts: string[] = [];

  const units: Array<{ name: Intl.RelativeTimeFormatUnit; ms: number }> = [
    { name: 'year', ms: MS_PER_YEAR },
    { name: 'month', ms: MS_PER_MONTH },
    { name: 'week', ms: MS_PER_WEEK },
    { name: 'day', ms: MS_PER_DAY },
    { name: 'hour', ms: MS_PER_HOUR },
    { name: 'minute', ms: MS_PER_MINUTE },
    { name: 'second', ms: MS_PER_SECOND },
  ];

  const listFormatter = new Intl.ListFormat(locale, { style: 'long', type: 'conjunction' });

  for (const { name, ms } of units) {
    if (parts.length >= maxUnits) break;

    const value = Math.floor(diff / ms);
    if (value > 0) {
      diff %= ms;
      const pluralRules = new Intl.PluralRules(locale);
      const category = pluralRules.select(value);

      // Simple pluralization
      const unitName = category === 'one' ? name : `${name}s`;
      parts.push(`${value} ${unitName}`);
    }
  }

  if (parts.length === 0) {
    return '0 seconds';
  }

  return listFormatter.format(parts);
}

/**
 * Check if a date is within a certain range from now
 *
 * @example
 * ```ts
 * import { isWithin } from 'tempus-time/relative';
 *
 * isWithin(someDate, 5, 'minute'); // true if within 5 minutes of now
 * isWithin(someDate, 1, 'hour'); // true if within 1 hour of now
 * ```
 */
export function isWithin(
  date: Tempus | Date | string | number,
  amount: number,
  unit: 'second' | 'minute' | 'hour' | 'day' | 'week' | 'month' | 'year'
): boolean {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  const now = Tempus.now();
  const diff = Math.abs(tempus.diffIn(now, unit));
  return diff <= amount;
}

/**
 * Get relative time with custom thresholds
 *
 * @example
 * ```ts
 * import { relativeWithThresholds } from 'tempus-time/relative';
 *
 * relativeWithThresholds(date, {
 *   second: 60,  // show seconds up to 60s
 *   minute: 60,  // show minutes up to 60m
 *   hour: 24,    // show hours up to 24h
 *   day: 7,      // show days up to 7d
 *   week: 4,     // show weeks up to 4w
 *   month: 12,   // show months up to 12m
 * });
 * ```
 */
export function relativeWithThresholds(
  date: Tempus | Date | string | number,
  thresholds: Partial<Record<RelativeTimeUnit, number>>,
  options: RelativeTimeOptions = {}
): string {
  const { locale = 'en', style = 'long', numeric = 'auto' } = options;

  const tempus = date instanceof Tempus ? date : new Tempus(date);
  const now = Tempus.now();
  const diff = tempus.timestamp - now.timestamp;
  const absDiff = Math.abs(diff);

  const defaultThresholds: Record<RelativeTimeUnit, { threshold: number; factor: number }> = {
    second: { threshold: thresholds.second ?? 60, factor: MS_PER_SECOND },
    minute: { threshold: thresholds.minute ?? 60, factor: MS_PER_MINUTE },
    hour: { threshold: thresholds.hour ?? 24, factor: MS_PER_HOUR },
    day: { threshold: thresholds.day ?? 7, factor: MS_PER_DAY },
    week: { threshold: thresholds.week ?? 4, factor: MS_PER_WEEK },
    month: { threshold: thresholds.month ?? 12, factor: MS_PER_MONTH },
    year: { threshold: Infinity, factor: MS_PER_YEAR },
  };

  const orderedUnits: RelativeTimeUnit[] = ['second', 'minute', 'hour', 'day', 'week', 'month', 'year'];

  let unit: RelativeTimeUnit = 'second';
  let value = 0;

  for (const u of orderedUnits) {
    const { threshold, factor } = defaultThresholds[u];
    const unitValue = Math.abs(Math.round(diff / factor));

    if (unitValue < threshold || u === 'year') {
      unit = u;
      value = Math.round(diff / factor);
      break;
    }
  }

  const formatter = new Intl.RelativeTimeFormat(locale, { style, numeric });
  return formatter.format(value, unit);
}
