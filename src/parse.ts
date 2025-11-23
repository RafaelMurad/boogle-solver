/**
 * Parsing functions for Tempus
 * Tree-shakeable module for date parsing
 */

import type { ParseOptions, DateTimeComponents } from './types.js';
import { Tempus } from './tempus.js';
import { MONTH_NAMES, MONTH_NAMES_SHORT } from './constants.js';

/**
 * Parse format tokens to regex patterns
 */
const PARSE_TOKENS: Record<string, { regex: string; handler: (match: string, components: DateTimeComponents) => void }> = {
  YYYY: {
    regex: '(\\d{4})',
    handler: (match, c) => { c.year = parseInt(match, 10); },
  },
  YY: {
    regex: '(\\d{2})',
    handler: (match, c) => {
      const year = parseInt(match, 10);
      c.year = year >= 70 ? 1900 + year : 2000 + year;
    },
  },
  MM: {
    regex: '(\\d{2})',
    handler: (match, c) => { c.month = parseInt(match, 10); },
  },
  M: {
    regex: '(\\d{1,2})',
    handler: (match, c) => { c.month = parseInt(match, 10); },
  },
  DD: {
    regex: '(\\d{2})',
    handler: (match, c) => { c.day = parseInt(match, 10); },
  },
  D: {
    regex: '(\\d{1,2})',
    handler: (match, c) => { c.day = parseInt(match, 10); },
  },
  HH: {
    regex: '(\\d{2})',
    handler: (match, c) => { c.hour = parseInt(match, 10); },
  },
  H: {
    regex: '(\\d{1,2})',
    handler: (match, c) => { c.hour = parseInt(match, 10); },
  },
  hh: {
    regex: '(\\d{2})',
    handler: (match, c) => { c.hour = parseInt(match, 10); },
  },
  h: {
    regex: '(\\d{1,2})',
    handler: (match, c) => { c.hour = parseInt(match, 10); },
  },
  mm: {
    regex: '(\\d{2})',
    handler: (match, c) => { c.minute = parseInt(match, 10); },
  },
  m: {
    regex: '(\\d{1,2})',
    handler: (match, c) => { c.minute = parseInt(match, 10); },
  },
  ss: {
    regex: '(\\d{2})',
    handler: (match, c) => { c.second = parseInt(match, 10); },
  },
  s: {
    regex: '(\\d{1,2})',
    handler: (match, c) => { c.second = parseInt(match, 10); },
  },
  SSS: {
    regex: '(\\d{3})',
    handler: (match, c) => { c.millisecond = parseInt(match, 10); },
  },
  MMMM: {
    regex: `(${MONTH_NAMES.join('|')})`,
    handler: (match, c) => {
      const index = MONTH_NAMES.findIndex(m => m.toLowerCase() === match.toLowerCase());
      if (index !== -1) c.month = index + 1;
    },
  },
  MMM: {
    regex: `(${MONTH_NAMES_SHORT.join('|')})`,
    handler: (match, c) => {
      const index = MONTH_NAMES_SHORT.findIndex(m => m.toLowerCase() === match.toLowerCase());
      if (index !== -1) c.month = index + 1;
    },
  },
  A: {
    regex: '(AM|PM)',
    handler: (match, c) => {
      if (match === 'PM' && c.hour !== undefined && c.hour < 12) {
        c.hour += 12;
      } else if (match === 'AM' && c.hour === 12) {
        c.hour = 0;
      }
    },
  },
  a: {
    regex: '(am|pm)',
    handler: (match, c) => {
      if (match === 'pm' && c.hour !== undefined && c.hour < 12) {
        c.hour += 12;
      } else if (match === 'am' && c.hour === 12) {
        c.hour = 0;
      }
    },
  },
  X: {
    regex: '(\\d+)',
    handler: (match, c) => {
      const date = new Date(parseInt(match, 10) * 1000);
      c.year = date.getFullYear();
      c.month = date.getMonth() + 1;
      c.day = date.getDate();
      c.hour = date.getHours();
      c.minute = date.getMinutes();
      c.second = date.getSeconds();
      c.millisecond = date.getMilliseconds();
    },
  },
  x: {
    regex: '(\\d+)',
    handler: (match, c) => {
      const date = new Date(parseInt(match, 10));
      c.year = date.getFullYear();
      c.month = date.getMonth() + 1;
      c.day = date.getDate();
      c.hour = date.getHours();
      c.minute = date.getMinutes();
      c.second = date.getSeconds();
      c.millisecond = date.getMilliseconds();
    },
  },
};

/**
 * Escape special regex characters
 */
function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Parse a date string using a format string
 *
 * @example
 * ```ts
 * import { parse } from 'tempus-time/parse';
 *
 * parse('2024-01-15', 'YYYY-MM-DD');
 * parse('January 15, 2024', 'MMMM DD, YYYY');
 * parse('01/15/24 10:30 AM', 'MM/DD/YY hh:mm A');
 * ```
 */
export function parse(input: string, formatString: string, options?: ParseOptions): Tempus {
  const components: DateTimeComponents = {
    year: 1970,
    month: 1,
    day: 1,
    hour: 0,
    minute: 0,
    second: 0,
    millisecond: 0,
  };

  // Sort tokens by length (longest first) to match greedily
  const sortedTokens = Object.keys(PARSE_TOKENS).sort((a, b) => b.length - a.length);

  // Build regex pattern and collect handlers
  let pattern = formatString;
  const handlers: Array<(match: string) => void> = [];

  for (const token of sortedTokens) {
    const tokenConfig = PARSE_TOKENS[token];
    if (tokenConfig && pattern.includes(token)) {
      pattern = pattern.replace(new RegExp(escapeRegex(token), 'g'), () => {
        handlers.push((match: string) => tokenConfig.handler(match, components));
        return tokenConfig.regex;
      });
    }
  }

  // Escape remaining special characters
  pattern = pattern.replace(/[.*+?^${}()|[\]\\]/g, (match) => {
    // Don't escape our capture groups
    if (match === '(' || match === ')') return match;
    return '\\' + match;
  });

  // Match the input
  const regex = new RegExp(`^${pattern}$`, 'i');
  const matches = input.match(regex);

  if (!matches) {
    if (options?.strict) {
      throw new Error(`Unable to parse "${input}" with format "${formatString}"`);
    }
    // Fall back to native Date parsing
    return new Tempus(input, { timezone: options?.timezone, locale: options?.locale });
  }

  // Apply handlers to matched groups
  for (let i = 1; i < matches.length && i <= handlers.length; i++) {
    const handler = handlers[i - 1];
    const match = matches[i];
    if (handler && match) {
      handler(match);
    }
  }

  return new Tempus(components, { timezone: options?.timezone, locale: options?.locale });
}

/**
 * Parse an ISO 8601 date string
 */
export function parseISO(input: string, options?: ParseOptions): Tempus {
  return new Tempus(input, { timezone: options?.timezone, locale: options?.locale });
}

/**
 * Parse a Unix timestamp (seconds)
 */
export function parseUnix(timestamp: number, options?: ParseOptions): Tempus {
  return Tempus.fromUnix(timestamp, { timezone: options?.timezone, locale: options?.locale });
}

/**
 * Parse a Unix timestamp (milliseconds)
 */
export function parseMillis(timestamp: number, options?: ParseOptions): Tempus {
  return new Tempus(timestamp, { timezone: options?.timezone, locale: options?.locale });
}

/**
 * Try to parse a date string with multiple formats
 * Returns the first successful parse, or throws if none match
 *
 * @example
 * ```ts
 * import { parseMultiple } from 'tempus-time/parse';
 *
 * parseMultiple('2024-01-15', ['MM/DD/YYYY', 'YYYY-MM-DD', 'DD.MM.YYYY']);
 * ```
 */
export function parseMultiple(input: string, formats: string[], options?: ParseOptions): Tempus {
  for (const formatString of formats) {
    try {
      return parse(input, formatString, { ...options, strict: true });
    } catch {
      // Try next format
    }
  }
  throw new Error(`Unable to parse "${input}" with any of the provided formats`);
}

/**
 * Check if a string is a valid date
 */
export function isValid(input: string, formatString?: string): boolean {
  try {
    if (formatString) {
      parse(input, formatString, { strict: true });
    } else {
      const date = new Date(input);
      if (isNaN(date.getTime())) return false;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Common date format patterns for auto-detection
 */
export const COMMON_FORMATS = [
  'YYYY-MM-DD',
  'YYYY/MM/DD',
  'DD-MM-YYYY',
  'DD/MM/YYYY',
  'MM-DD-YYYY',
  'MM/DD/YYYY',
  'YYYY-MM-DD HH:mm:ss',
  'YYYY-MM-DD HH:mm',
  'DD/MM/YYYY HH:mm:ss',
  'MM/DD/YYYY HH:mm:ss',
  'MMMM DD, YYYY',
  'MMM DD, YYYY',
  'DD MMM YYYY',
  'DD MMMM YYYY',
] as const;
