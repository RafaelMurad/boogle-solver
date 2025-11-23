/**
 * Core types for Tempus date/time library
 */

/** Units for date/time manipulation */
export type DateTimeUnit =
  | 'year'
  | 'month'
  | 'week'
  | 'day'
  | 'hour'
  | 'minute'
  | 'second'
  | 'millisecond';

/** Shorter unit aliases */
export type DateTimeUnitShort = 'y' | 'M' | 'w' | 'd' | 'h' | 'm' | 's' | 'ms';

/** Combined unit type */
export type Unit = DateTimeUnit | DateTimeUnitShort;

/** Day of week (0 = Sunday, 6 = Saturday) */
export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Month (1-12) */
export type Month = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

/** Date/time components for construction */
export interface DateTimeComponents {
  year?: number;
  month?: number; // 1-12 (not 0-indexed like JS Date!)
  day?: number;
  hour?: number;
  minute?: number;
  second?: number;
  millisecond?: number;
}

/** Options for creating a Tempus instance */
export interface TempusOptions {
  timezone?: string;
  locale?: string;
}

/** Duration components */
export interface DurationComponents {
  years?: number;
  months?: number;
  weeks?: number;
  days?: number;
  hours?: number;
  minutes?: number;
  seconds?: number;
  milliseconds?: number;
}

/** Format options using Intl.DateTimeFormat */
export interface FormatOptions {
  locale?: string;
  dateStyle?: 'full' | 'long' | 'medium' | 'short';
  timeStyle?: 'full' | 'long' | 'medium' | 'short';
  weekday?: 'long' | 'short' | 'narrow';
  era?: 'long' | 'short' | 'narrow';
  year?: 'numeric' | '2-digit';
  month?: 'numeric' | '2-digit' | 'long' | 'short' | 'narrow';
  day?: 'numeric' | '2-digit';
  hour?: 'numeric' | '2-digit';
  minute?: 'numeric' | '2-digit';
  second?: 'numeric' | '2-digit';
  fractionalSecondDigits?: 1 | 2 | 3;
  timeZoneName?: 'long' | 'short' | 'shortOffset' | 'longOffset' | 'shortGeneric' | 'longGeneric';
  hour12?: boolean;
  timeZone?: string;
}

/** Relative time formatting options */
export interface RelativeTimeOptions {
  locale?: string;
  style?: 'long' | 'short' | 'narrow';
  numeric?: 'always' | 'auto';
}

/** Parse options */
export interface ParseOptions {
  format?: string;
  timezone?: string;
  locale?: string;
  strict?: boolean;
}

/** Comparison result */
export type ComparisonResult = -1 | 0 | 1;

/** Valid input types for Tempus */
export type TempusInput = Date | string | number | DateTimeComponents | null | undefined;

/** Interval between two dates */
export interface Interval {
  start: Date;
  end: Date;
}

/** Week info */
export interface WeekInfo {
  weekNumber: number;
  weekYear: number;
}

/** Quarter info */
export type Quarter = 1 | 2 | 3 | 4;
