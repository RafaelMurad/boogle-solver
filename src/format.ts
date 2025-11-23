/**
 * Formatting functions for Tempus
 * Tree-shakeable module for date formatting
 */

import type { FormatOptions } from './types.js';
import { Tempus } from './tempus.js';
import {
  DAY_NAMES,
  DAY_NAMES_SHORT,
  MONTH_NAMES,
  MONTH_NAMES_SHORT,
} from './constants.js';

/**
 * Pad a number with leading zeros
 */
function pad(num: number, length: number = 2): string {
  return String(num).padStart(length, '0');
}

/**
 * Format tokens and their replacements
 */
const FORMAT_TOKENS: Record<string, (t: Tempus) => string> = {
  // Year
  YYYY: (t) => String(t.year),
  YY: (t) => String(t.year).slice(-2),

  // Month
  MMMM: (t) => MONTH_NAMES[t.month - 1] ?? '',
  MMM: (t) => MONTH_NAMES_SHORT[t.month - 1] ?? '',
  MM: (t) => pad(t.month),
  M: (t) => String(t.month),

  // Day of month
  DD: (t) => pad(t.day),
  D: (t) => String(t.day),
  Do: (t) => `${t.day}${getOrdinal(t.day)}`,

  // Day of week
  dddd: (t) => DAY_NAMES[t.dayOfWeek] ?? '',
  ddd: (t) => DAY_NAMES_SHORT[t.dayOfWeek] ?? '',
  dd: (t) => (DAY_NAMES_SHORT[t.dayOfWeek] ?? '').slice(0, 2),
  d: (t) => String(t.dayOfWeek),

  // Hour
  HH: (t) => pad(t.hour),
  H: (t) => String(t.hour),
  hh: (t) => pad(t.hour % 12 || 12),
  h: (t) => String(t.hour % 12 || 12),

  // Minute
  mm: (t) => pad(t.minute),
  m: (t) => String(t.minute),

  // Second
  ss: (t) => pad(t.second),
  s: (t) => String(t.second),

  // Millisecond
  SSS: (t) => pad(t.millisecond, 3),
  SS: (t) => pad(Math.floor(t.millisecond / 10)),
  S: (t) => String(Math.floor(t.millisecond / 100)),

  // AM/PM
  A: (t) => (t.hour < 12 ? 'AM' : 'PM'),
  a: (t) => (t.hour < 12 ? 'am' : 'pm'),

  // Timezone offset
  Z: (t) => formatTimezoneOffset(t.toDate().getTimezoneOffset()),
  ZZ: (t) => formatTimezoneOffset(t.toDate().getTimezoneOffset(), false),

  // Unix timestamp
  X: (t) => String(t.unix),
  x: (t) => String(t.timestamp),

  // Week
  W: (t) => String(t.week),
  WW: (t) => pad(t.week),

  // Quarter
  Q: (t) => String(t.quarter),

  // Day of year
  DDD: (t) => String(t.dayOfYear),
  DDDD: (t) => pad(t.dayOfYear, 3),
};

/**
 * Get ordinal suffix for a number
 */
function getOrdinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return s[(v - 20) % 10] ?? s[v] ?? s[0] ?? '';
}

/**
 * Format timezone offset
 */
function formatTimezoneOffset(offset: number, withColon: boolean = true): string {
  const sign = offset <= 0 ? '+' : '-';
  const absOffset = Math.abs(offset);
  const hours = pad(Math.floor(absOffset / 60));
  const minutes = pad(absOffset % 60);
  return withColon ? `${sign}${hours}:${minutes}` : `${sign}${hours}${minutes}`;
}

/**
 * Format a Tempus instance using a format string
 *
 * @example
 * ```ts
 * import { format } from 'tempus-time/format';
 * import { Tempus } from 'tempus-time';
 *
 * const date = new Tempus('2024-01-15T10:30:00');
 *
 * format(date, 'YYYY-MM-DD'); // '2024-01-15'
 * format(date, 'MMMM Do, YYYY'); // 'January 15th, 2024'
 * format(date, 'dddd, MMM D, YYYY h:mm A'); // 'Monday, Jan 15, 2024 10:30 AM'
 * ```
 */
export function format(date: Tempus | Date | string | number, formatString: string): string {
  const tempus = date instanceof Tempus ? date : new Tempus(date);

  // Sort tokens by length (longest first) to match greedily
  const sortedTokens = Object.keys(FORMAT_TOKENS).sort((a, b) => b.length - a.length);

  let result = formatString;
  let escaped = false;
  let buffer = '';
  let output = '';

  for (let i = 0; i < result.length; i++) {
    const char = result[i];

    // Handle escape characters
    if (char === '[') {
      escaped = true;
      continue;
    }
    if (char === ']') {
      escaped = false;
      output += buffer;
      buffer = '';
      continue;
    }

    if (escaped) {
      buffer += char;
      continue;
    }

    // Try to match tokens
    let matched = false;
    for (const token of sortedTokens) {
      if (result.slice(i).startsWith(token)) {
        const formatter = FORMAT_TOKENS[token];
        if (formatter) {
          output += formatter(tempus);
          i += token.length - 1;
          matched = true;
          break;
        }
      }
    }

    if (!matched) {
      output += char;
    }
  }

  return output;
}

/**
 * Format using Intl.DateTimeFormat for locale-aware formatting
 *
 * @example
 * ```ts
 * import { formatIntl } from 'tempus-time/format';
 * import { Tempus } from 'tempus-time';
 *
 * const date = new Tempus('2024-01-15T10:30:00');
 *
 * formatIntl(date, { dateStyle: 'full', locale: 'en-US' });
 * // 'Monday, January 15, 2024'
 *
 * formatIntl(date, { dateStyle: 'full', locale: 'de-DE' });
 * // 'Montag, 15. Januar 2024'
 * ```
 */
export function formatIntl(
  date: Tempus | Date | string | number,
  options: FormatOptions = {}
): string {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  const { locale = 'en-US', ...formatOptions } = options;

  const formatter = new Intl.DateTimeFormat(locale, formatOptions);
  return formatter.format(tempus.toDate());
}

/**
 * Format as ISO 8601 date string (YYYY-MM-DD)
 */
export function formatDate(date: Tempus | Date | string | number): string {
  return format(date, 'YYYY-MM-DD');
}

/**
 * Format as ISO 8601 time string (HH:mm:ss)
 */
export function formatTime(date: Tempus | Date | string | number): string {
  return format(date, 'HH:mm:ss');
}

/**
 * Format as ISO 8601 datetime string
 */
export function formatISO(date: Tempus | Date | string | number): string {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.toISOString();
}

/**
 * Format as RFC 2822 string
 */
export function formatRFC2822(date: Tempus | Date | string | number): string {
  return format(date, 'ddd, DD MMM YYYY HH:mm:ss ZZ');
}

/**
 * Format as HTTP date string (for HTTP headers)
 */
export function formatHTTP(date: Tempus | Date | string | number): string {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  return tempus.toDate().toUTCString();
}

/**
 * Common format presets
 */
export const FORMAT_PRESETS = {
  /** ISO 8601 date: 2024-01-15 */
  DATE: 'YYYY-MM-DD',
  /** ISO 8601 time: 10:30:00 */
  TIME: 'HH:mm:ss',
  /** ISO 8601 datetime: 2024-01-15T10:30:00 */
  DATETIME: 'YYYY-MM-DD[T]HH:mm:ss',
  /** Short date: 01/15/2024 */
  DATE_SHORT: 'MM/DD/YYYY',
  /** Long date: January 15, 2024 */
  DATE_LONG: 'MMMM D, YYYY',
  /** Full date: Monday, January 15, 2024 */
  DATE_FULL: 'dddd, MMMM D, YYYY',
  /** Time 12h: 10:30 AM */
  TIME_12H: 'h:mm A',
  /** Time with seconds 12h: 10:30:00 AM */
  TIME_12H_FULL: 'h:mm:ss A',
  /** Datetime short: 01/15/2024 10:30 AM */
  DATETIME_SHORT: 'MM/DD/YYYY h:mm A',
  /** Datetime long: January 15, 2024 at 10:30 AM */
  DATETIME_LONG: 'MMMM D, YYYY [at] h:mm A',
} as const;
