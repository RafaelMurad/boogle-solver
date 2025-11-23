/**
 * Constants for Tempus date/time library
 */

/** Milliseconds in various units */
export const MS_PER_SECOND = 1000;
export const MS_PER_MINUTE = MS_PER_SECOND * 60;
export const MS_PER_HOUR = MS_PER_MINUTE * 60;
export const MS_PER_DAY = MS_PER_HOUR * 24;
export const MS_PER_WEEK = MS_PER_DAY * 7;

/** Average days in year/month (for approximations) */
export const DAYS_PER_YEAR = 365.25;
export const DAYS_PER_MONTH = 30.4375;
export const MS_PER_YEAR = MS_PER_DAY * DAYS_PER_YEAR;
export const MS_PER_MONTH = MS_PER_DAY * DAYS_PER_MONTH;

/** Days in each month (non-leap year) */
export const DAYS_IN_MONTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;

/** Unit to milliseconds mapping */
export const UNIT_TO_MS: Record<string, number> = {
  year: MS_PER_YEAR,
  y: MS_PER_YEAR,
  month: MS_PER_MONTH,
  M: MS_PER_MONTH,
  week: MS_PER_WEEK,
  w: MS_PER_WEEK,
  day: MS_PER_DAY,
  d: MS_PER_DAY,
  hour: MS_PER_HOUR,
  h: MS_PER_HOUR,
  minute: MS_PER_MINUTE,
  m: MS_PER_MINUTE,
  second: MS_PER_SECOND,
  s: MS_PER_SECOND,
  millisecond: 1,
  ms: 1,
};

/** Normalize unit aliases to full names */
export const UNIT_ALIASES: Record<string, string> = {
  y: 'year',
  M: 'month',
  w: 'week',
  d: 'day',
  h: 'hour',
  m: 'minute',
  s: 'second',
  ms: 'millisecond',
  years: 'year',
  months: 'month',
  weeks: 'week',
  days: 'day',
  hours: 'hour',
  minutes: 'minute',
  seconds: 'second',
  milliseconds: 'millisecond',
};

/** Day names */
export const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

/** Short day names */
export const DAY_NAMES_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

/** Month names */
export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

/** Short month names */
export const MONTH_NAMES_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

/** ISO format string */
export const ISO_FORMAT = "YYYY-MM-DD'T'HH:mm:ss.SSSZ";

/** Default format string */
export const DEFAULT_FORMAT = 'YYYY-MM-DD HH:mm:ss';

/** Date only format */
export const DATE_FORMAT = 'YYYY-MM-DD';

/** Time only format */
export const TIME_FORMAT = 'HH:mm:ss';
