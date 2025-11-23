/**
 * Timezone functions for Tempus
 * Tree-shakeable module for timezone handling
 */

import { Tempus } from './tempus.js';

/**
 * Timezone info
 */
export interface TimezoneInfo {
  name: string;
  offset: number;
  offsetString: string;
  abbreviation: string;
  isDST: boolean;
}

/**
 * Get the local timezone name
 */
export function getLocalTimezone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/**
 * Get timezone offset in minutes for a specific timezone
 */
export function getTimezoneOffset(timezone: string, date?: Date): number {
  const targetDate = date ?? new Date();

  // Format in the target timezone
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hour12: false,
  });

  const parts = formatter.formatToParts(targetDate);
  const getPart = (type: string): number => {
    const part = parts.find(p => p.type === type);
    return part ? parseInt(part.value, 10) : 0;
  };

  const tzDate = new Date(
    getPart('year'),
    getPart('month') - 1,
    getPart('day'),
    getPart('hour'),
    getPart('minute'),
    getPart('second')
  );

  // Calculate offset in minutes
  const utcDate = new Date(targetDate.toISOString().slice(0, -1));
  return Math.round((tzDate.getTime() - utcDate.getTime()) / 60000);
}

/**
 * Format timezone offset as string (+05:30, -08:00, etc.)
 */
export function formatTimezoneOffset(offsetMinutes: number): string {
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const absOffset = Math.abs(offsetMinutes);
  const hours = String(Math.floor(absOffset / 60)).padStart(2, '0');
  const minutes = String(absOffset % 60).padStart(2, '0');
  return `${sign}${hours}:${minutes}`;
}

/**
 * Get timezone abbreviation (EST, PST, etc.)
 */
export function getTimezoneAbbreviation(timezone: string, date?: Date): string {
  const targetDate = date ?? new Date();

  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    timeZoneName: 'short',
  });

  const parts = formatter.formatToParts(targetDate);
  const tzPart = parts.find(p => p.type === 'timeZoneName');
  return tzPart?.value ?? timezone;
}

/**
 * Check if a timezone is currently in DST
 */
export function isDST(timezone: string, date?: Date): boolean {
  const targetDate = date ?? new Date();
  const year = targetDate.getFullYear();

  // Get January and July offsets
  const jan = getTimezoneOffset(timezone, new Date(year, 0, 1));
  const jul = getTimezoneOffset(timezone, new Date(year, 6, 1));
  const current = getTimezoneOffset(timezone, targetDate);

  // DST is when current offset is the larger of the two
  const standardOffset = Math.min(jan, jul);
  return current > standardOffset;
}

/**
 * Get full timezone info
 */
export function getTimezoneInfo(timezone: string, date?: Date): TimezoneInfo {
  const targetDate = date ?? new Date();
  const offset = getTimezoneOffset(timezone, targetDate);

  return {
    name: timezone,
    offset,
    offsetString: formatTimezoneOffset(offset),
    abbreviation: getTimezoneAbbreviation(timezone, targetDate),
    isDST: isDST(timezone, targetDate),
  };
}

/**
 * Convert a date from one timezone to another
 *
 * @example
 * ```ts
 * import { convertTimezone } from 'tempus-time/timezone';
 * import { Tempus } from 'tempus-time';
 *
 * const nyTime = new Tempus('2024-01-15T10:00:00');
 * const laTime = convertTimezone(nyTime, 'America/New_York', 'America/Los_Angeles');
 * ```
 */
export function convertTimezone(
  date: Tempus | Date | string | number,
  fromTimezone: string,
  toTimezone: string
): Tempus {
  const tempus = date instanceof Tempus ? date : new Tempus(date);
  const jsDate = tempus.toDate();

  // Get offsets
  const fromOffset = getTimezoneOffset(fromTimezone, jsDate);
  const toOffset = getTimezoneOffset(toTimezone, jsDate);

  // Calculate the difference and adjust
  const diffMinutes = toOffset - fromOffset;
  return tempus.add(diffMinutes, 'minute').with({ timezone: toTimezone });
}

/**
 * Format a date in a specific timezone
 *
 * @example
 * ```ts
 * import { formatInTimezone } from 'tempus-time/timezone';
 * import { Tempus } from 'tempus-time';
 *
 * const date = new Tempus('2024-01-15T10:00:00Z');
 * formatInTimezone(date, 'America/New_York');
 * // '1/15/2024, 5:00:00 AM'
 * ```
 */
export function formatInTimezone(
  date: Tempus | Date | string | number,
  timezone: string,
  options?: Intl.DateTimeFormatOptions
): string {
  const tempus = date instanceof Tempus ? date : new Tempus(date);

  const formatter = new Intl.DateTimeFormat('en-US', {
    ...options,
    timeZone: timezone,
  });

  return formatter.format(tempus.toDate());
}

/**
 * Get the current time in a specific timezone
 */
export function nowInTimezone(timezone: string): Tempus {
  return Tempus.now().with({ timezone });
}

/**
 * List of common timezones
 */
export const COMMON_TIMEZONES = [
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Anchorage',
  'Pacific/Honolulu',
  'America/Toronto',
  'America/Vancouver',
  'America/Mexico_City',
  'America/Sao_Paulo',
  'America/Buenos_Aires',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Europe/Rome',
  'Europe/Madrid',
  'Europe/Amsterdam',
  'Europe/Moscow',
  'Europe/Istanbul',
  'Africa/Cairo',
  'Africa/Johannesburg',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Bangkok',
  'Asia/Singapore',
  'Asia/Hong_Kong',
  'Asia/Shanghai',
  'Asia/Tokyo',
  'Asia/Seoul',
  'Australia/Sydney',
  'Australia/Melbourne',
  'Australia/Perth',
  'Pacific/Auckland',
  'Pacific/Fiji',
] as const;

/**
 * Check if a timezone name is valid
 */
export function isValidTimezone(timezone: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
}

/**
 * Get all available timezone names (IANA timezone database)
 * Note: This relies on Intl.supportedValuesOf which may not be available in all environments
 */
export function getAvailableTimezones(): string[] {
  if (typeof Intl !== 'undefined' && 'supportedValuesOf' in Intl) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (Intl as any).supportedValuesOf('timeZone') as string[];
  }
  // Fallback to common timezones
  return [...COMMON_TIMEZONES];
}
