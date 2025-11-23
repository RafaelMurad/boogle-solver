/**
 * Tempus - A modern, immutable, tree-shakeable date/time library
 *
 * @packageDocumentation
 * @module tempus-time
 *
 * @example
 * ```ts
 * // Import the main class
 * import { Tempus } from 'tempus-time';
 *
 * // Create instances
 * const now = Tempus.now();
 * const date = new Tempus('2024-01-15');
 *
 * // Immutable operations
 * const tomorrow = now.add(1, 'day');
 * const lastMonth = now.subtract(1, 'month');
 *
 * // Comparisons
 * if (date.isBefore(now)) {
 *   console.log('Date is in the past');
 * }
 * ```
 *
 * @example
 * ```ts
 * // Tree-shakeable imports
 * import { format } from 'tempus-time/format';
 * import { relative } from 'tempus-time/relative';
 * import { Duration } from 'tempus-time/duration';
 * import { convertTimezone } from 'tempus-time/timezone';
 * ```
 */

// Core class
export { Tempus } from './tempus.js';
export { default } from './tempus.js';

// Types
export type {
  DateTimeUnit,
  DateTimeUnitShort,
  Unit,
  DayOfWeek,
  Month,
  DateTimeComponents,
  TempusOptions,
  DurationComponents,
  FormatOptions,
  RelativeTimeOptions,
  ParseOptions,
  ComparisonResult,
  TempusInput,
  Interval,
  WeekInfo,
  Quarter,
} from './types.js';

// Constants
export {
  MS_PER_SECOND,
  MS_PER_MINUTE,
  MS_PER_HOUR,
  MS_PER_DAY,
  MS_PER_WEEK,
  MS_PER_YEAR,
  MS_PER_MONTH,
  DAYS_PER_YEAR,
  DAYS_PER_MONTH,
  DAYS_IN_MONTHS,
  DAY_NAMES,
  DAY_NAMES_SHORT,
  MONTH_NAMES,
  MONTH_NAMES_SHORT,
  ISO_FORMAT,
  DEFAULT_FORMAT,
  DATE_FORMAT,
  TIME_FORMAT,
} from './constants.js';

// Duration
export { Duration, years, months, weeks, days, hours, minutes, seconds, milliseconds } from './duration.js';

// Format
export {
  format,
  formatIntl,
  formatDate,
  formatTime,
  formatISO,
  formatRFC2822,
  formatHTTP,
  FORMAT_PRESETS,
} from './format.js';

// Parse
export {
  parse,
  parseISO,
  parseUnix,
  parseMillis,
  parseMultiple,
  isValid,
  COMMON_FORMATS,
} from './parse.js';

// Relative time
export {
  relative,
  relativeFrom,
  timeAgo,
  timeUntil,
  calendar,
  timeDiff,
  isWithin,
  relativeWithThresholds,
} from './relative.js';

// Timezone
export {
  getLocalTimezone,
  getTimezoneOffset,
  formatTimezoneOffset,
  getTimezoneAbbreviation,
  isDST,
  getTimezoneInfo,
  convertTimezone,
  formatInTimezone,
  nowInTimezone,
  COMMON_TIMEZONES,
  isValidTimezone,
  getAvailableTimezones,
} from './timezone.js';
export type { TimezoneInfo } from './timezone.js';

// Utilities
export {
  // Validation
  isValidDate,
  isLeapYear,
  getDaysInMonth,
  getDaysInYear,
  isDateExists,
  // Manipulation
  add,
  subtract,
  startOf,
  endOf,
  diff,
  // Comparison
  isBefore,
  isAfter,
  isEqual,
  isSame,
  min,
  max,
  clamp,
  // Queries
  isToday,
  isYesterday,
  isTomorrow,
  isPast,
  isFuture,
  isWeekend,
  isWeekday,
  // Intervals
  interval,
  isWithinInterval,
  areIntervalsOverlapping,
  getIntervalIntersection,
  getIntervalDuration,
  // Range
  range,
  eachDayOfMonth,
  eachDayOfWeek,
  eachDayOfYear,
  // Getters
  getYear,
  getMonth,
  getDay,
  getDayOfWeek,
  getHour,
  getMinute,
  getSecond,
  getMillisecond,
  getQuarter,
  getWeek,
  getDayOfYear,
  // Setters
  set,
  setComponents,
  // Conversion
  toUnix,
  toMillis,
  toDate,
  toISOString,
} from './utils.js';
