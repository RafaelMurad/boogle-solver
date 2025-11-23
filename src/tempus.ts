/**
 * Tempus - Main immutable DateTime class
 * Inspired by Temporal API, designed for tree-shaking
 */

import type {
  DateTimeComponents,
  TempusOptions,
  Unit,
  ComparisonResult,
  TempusInput,
  Quarter,
  WeekInfo,
} from './types.js';
import { UNIT_ALIASES, DAYS_IN_MONTHS } from './constants.js';

/**
 * Normalize unit string to standard form
 */
function normalizeUnit(unit: string): string {
  return UNIT_ALIASES[unit] ?? unit;
}

/**
 * Check if a year is a leap year
 */
function isLeapYearNum(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Get days in a specific month
 */
function getDaysInMonthNum(year: number, month: number): number {
  if (month === 2 && isLeapYearNum(year)) {
    return 29;
  }
  return DAYS_IN_MONTHS[month - 1] ?? 31;
}

/**
 * Tempus - Immutable DateTime class
 *
 * @example
 * ```ts
 * import { Tempus } from 'tempus-time';
 *
 * // Create from various inputs
 * const now = Tempus.now();
 * const fromDate = new Tempus(new Date());
 * const fromISO = new Tempus('2024-01-15T10:30:00Z');
 * const fromTimestamp = new Tempus(1705315800000);
 * const fromComponents = new Tempus({ year: 2024, month: 1, day: 15 });
 *
 * // Immutable operations
 * const tomorrow = now.add(1, 'day');
 * const lastMonth = now.subtract(1, 'month');
 * ```
 */
export class Tempus {
  private readonly _date: Date;
  private readonly _timezone?: string;
  private readonly _locale: string;

  /**
   * Create a new Tempus instance
   */
  constructor(input?: TempusInput, options?: TempusOptions) {
    this._timezone = options?.timezone;
    this._locale = options?.locale ?? 'en-US';

    if (input === null || input === undefined) {
      this._date = new Date();
    } else if (input instanceof Date) {
      this._date = new Date(input.getTime());
    } else if (typeof input === 'string') {
      this._date = new Date(input);
    } else if (typeof input === 'number') {
      this._date = new Date(input);
    } else {
      // DateTimeComponents
      const { year = 1970, month = 1, day = 1, hour = 0, minute = 0, second = 0, millisecond = 0 } = input;
      this._date = new Date(year, month - 1, day, hour, minute, second, millisecond);
    }

    // Validate the date
    if (isNaN(this._date.getTime())) {
      throw new Error('Invalid date');
    }

    // Freeze the internal date to prevent mutation
    Object.freeze(this._date);
  }

  // ============ Static Factory Methods ============

  /**
   * Create a Tempus instance for the current time
   */
  static now(options?: TempusOptions): Tempus {
    return new Tempus(new Date(), options);
  }

  /**
   * Create a Tempus instance from a Unix timestamp (seconds)
   */
  static fromUnix(timestamp: number, options?: TempusOptions): Tempus {
    return new Tempus(timestamp * 1000, options);
  }

  /**
   * Create a Tempus instance from components
   */
  static from(components: DateTimeComponents, options?: TempusOptions): Tempus {
    return new Tempus(components, options);
  }

  /**
   * Create a Tempus for today at midnight
   */
  static today(options?: TempusOptions): Tempus {
    const now = new Date();
    return new Tempus(
      { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() },
      options
    );
  }

  /**
   * Parse a date string with optional format
   */
  static parse(input: string, options?: TempusOptions): Tempus {
    return new Tempus(input, options);
  }

  /**
   * Create from ISO 8601 string
   */
  static fromISO(isoString: string, options?: TempusOptions): Tempus {
    return new Tempus(isoString, options);
  }

  /**
   * Get the minimum of multiple Tempus instances
   */
  static min(...dates: Tempus[]): Tempus {
    if (dates.length === 0) {
      throw new Error('At least one date is required');
    }
    return dates.reduce((min, current) => (current.isBefore(min) ? current : min));
  }

  /**
   * Get the maximum of multiple Tempus instances
   */
  static max(...dates: Tempus[]): Tempus {
    if (dates.length === 0) {
      throw new Error('At least one date is required');
    }
    return dates.reduce((max, current) => (current.isAfter(max) ? current : max));
  }

  // ============ Getters ============

  /** Get the year */
  get year(): number {
    return this._date.getFullYear();
  }

  /** Get the month (1-12, NOT 0-indexed!) */
  get month(): number {
    return this._date.getMonth() + 1;
  }

  /** Get the day of month (1-31) */
  get day(): number {
    return this._date.getDate();
  }

  /** Get the hour (0-23) */
  get hour(): number {
    return this._date.getHours();
  }

  /** Get the minute (0-59) */
  get minute(): number {
    return this._date.getMinutes();
  }

  /** Get the second (0-59) */
  get second(): number {
    return this._date.getSeconds();
  }

  /** Get the millisecond (0-999) */
  get millisecond(): number {
    return this._date.getMilliseconds();
  }

  /** Get the day of week (0 = Sunday, 6 = Saturday) */
  get dayOfWeek(): number {
    return this._date.getDay();
  }

  /** Get the day of year (1-366) */
  get dayOfYear(): number {
    const start = new Date(this.year, 0, 0);
    const diff = this._date.getTime() - start.getTime();
    const oneDay = 1000 * 60 * 60 * 24;
    return Math.floor(diff / oneDay);
  }

  /** Get the quarter (1-4) */
  get quarter(): Quarter {
    return (Math.floor(this.month / 4) + 1) as Quarter;
  }

  /** Get the week number and week year (ISO 8601) */
  get weekInfo(): WeekInfo {
    const target = new Date(this._date.valueOf());
    const dayNr = (this._date.getDay() + 6) % 7;
    target.setDate(target.getDate() - dayNr + 3);
    const firstThursday = target.valueOf();
    target.setMonth(0, 1);
    if (target.getDay() !== 4) {
      target.setMonth(0, 1 + ((4 - target.getDay() + 7) % 7));
    }
    const weekNumber = 1 + Math.ceil((firstThursday - target.valueOf()) / 604800000);
    const weekYear = new Date(firstThursday).getFullYear();
    return { weekNumber, weekYear };
  }

  /** Get ISO week number */
  get week(): number {
    return this.weekInfo.weekNumber;
  }

  /** Get the Unix timestamp (milliseconds) */
  get timestamp(): number {
    return this._date.getTime();
  }

  /** Get the Unix timestamp (seconds) */
  get unix(): number {
    return Math.floor(this._date.getTime() / 1000);
  }

  /** Get days in the current month */
  get daysInMonth(): number {
    return getDaysInMonthNum(this.year, this.month);
  }

  /** Get days in the current year */
  get daysInYear(): number {
    return this.isLeapYear ? 366 : 365;
  }

  /** Check if current year is a leap year */
  get isLeapYear(): boolean {
    return isLeapYearNum(this.year);
  }

  /** Get the timezone */
  get timezone(): string | undefined {
    return this._timezone;
  }

  /** Get the locale */
  get locale(): string {
    return this._locale;
  }

  // ============ Manipulation Methods (Immutable) ============

  /**
   * Add a specified amount to the date
   * @returns A new Tempus instance
   */
  add(amount: number, unit: Unit): Tempus {
    const normalizedUnit = normalizeUnit(unit);
    const newDate = new Date(this._date.getTime());

    switch (normalizedUnit) {
      case 'year':
        newDate.setFullYear(newDate.getFullYear() + amount);
        break;
      case 'month':
        newDate.setMonth(newDate.getMonth() + amount);
        break;
      case 'week':
        newDate.setDate(newDate.getDate() + amount * 7);
        break;
      case 'day':
        newDate.setDate(newDate.getDate() + amount);
        break;
      case 'hour':
        newDate.setHours(newDate.getHours() + amount);
        break;
      case 'minute':
        newDate.setMinutes(newDate.getMinutes() + amount);
        break;
      case 'second':
        newDate.setSeconds(newDate.getSeconds() + amount);
        break;
      case 'millisecond':
        newDate.setMilliseconds(newDate.getMilliseconds() + amount);
        break;
      default:
        throw new Error(`Unknown unit: ${unit}`);
    }

    return new Tempus(newDate, { timezone: this._timezone, locale: this._locale });
  }

  /**
   * Subtract a specified amount from the date
   * @returns A new Tempus instance
   */
  subtract(amount: number, unit: Unit): Tempus {
    return this.add(-amount, unit);
  }

  /**
   * Set a specific component
   * @returns A new Tempus instance
   */
  set(component: keyof DateTimeComponents, value: number): Tempus {
    const components: DateTimeComponents = {
      year: this.year,
      month: this.month,
      day: this.day,
      hour: this.hour,
      minute: this.minute,
      second: this.second,
      millisecond: this.millisecond,
    };
    components[component] = value;
    return new Tempus(components, { timezone: this._timezone, locale: this._locale });
  }

  /**
   * Get the start of a unit
   * @returns A new Tempus instance
   */
  startOf(unit: Unit): Tempus {
    const normalizedUnit = normalizeUnit(unit);
    const components: DateTimeComponents = {
      year: this.year,
      month: this.month,
      day: this.day,
      hour: this.hour,
      minute: this.minute,
      second: this.second,
      millisecond: this.millisecond,
    };

    switch (normalizedUnit) {
      case 'year':
        components.month = 1;
        components.day = 1;
        components.hour = 0;
        components.minute = 0;
        components.second = 0;
        components.millisecond = 0;
        break;
      case 'month':
        components.day = 1;
        components.hour = 0;
        components.minute = 0;
        components.second = 0;
        components.millisecond = 0;
        break;
      case 'week': {
        const dayOfWeek = this.dayOfWeek;
        const diff = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // Monday as start of week
        return this.subtract(diff, 'day').startOf('day');
      }
      case 'day':
        components.hour = 0;
        components.minute = 0;
        components.second = 0;
        components.millisecond = 0;
        break;
      case 'hour':
        components.minute = 0;
        components.second = 0;
        components.millisecond = 0;
        break;
      case 'minute':
        components.second = 0;
        components.millisecond = 0;
        break;
      case 'second':
        components.millisecond = 0;
        break;
      case 'millisecond':
        break;
      default:
        throw new Error(`Unknown unit: ${unit}`);
    }

    return new Tempus(components, { timezone: this._timezone, locale: this._locale });
  }

  /**
   * Get the end of a unit
   * @returns A new Tempus instance
   */
  endOf(unit: Unit): Tempus {
    const normalizedUnit = normalizeUnit(unit);
    const components: DateTimeComponents = {
      year: this.year,
      month: this.month,
      day: this.day,
      hour: this.hour,
      minute: this.minute,
      second: this.second,
      millisecond: this.millisecond,
    };

    switch (normalizedUnit) {
      case 'year':
        components.month = 12;
        components.day = 31;
        components.hour = 23;
        components.minute = 59;
        components.second = 59;
        components.millisecond = 999;
        break;
      case 'month':
        components.day = getDaysInMonthNum(this.year, this.month);
        components.hour = 23;
        components.minute = 59;
        components.second = 59;
        components.millisecond = 999;
        break;
      case 'week': {
        const dayOfWeek = this.dayOfWeek;
        const diff = dayOfWeek === 0 ? 0 : 7 - dayOfWeek;
        return this.add(diff, 'day').endOf('day');
      }
      case 'day':
        components.hour = 23;
        components.minute = 59;
        components.second = 59;
        components.millisecond = 999;
        break;
      case 'hour':
        components.minute = 59;
        components.second = 59;
        components.millisecond = 999;
        break;
      case 'minute':
        components.second = 59;
        components.millisecond = 999;
        break;
      case 'second':
        components.millisecond = 999;
        break;
      case 'millisecond':
        break;
      default:
        throw new Error(`Unknown unit: ${unit}`);
    }

    return new Tempus(components, { timezone: this._timezone, locale: this._locale });
  }

  // ============ Comparison Methods ============

  /**
   * Compare this date with another
   * @returns -1 if this is before, 0 if equal, 1 if after
   */
  compare(other: Tempus | Date | string | number): ComparisonResult {
    const otherTime = other instanceof Tempus ? other.timestamp : new Date(other).getTime();
    const diff = this.timestamp - otherTime;
    if (diff < 0) return -1;
    if (diff > 0) return 1;
    return 0;
  }

  /**
   * Check if this date is before another
   */
  isBefore(other: Tempus | Date | string | number): boolean {
    return this.compare(other) < 0;
  }

  /**
   * Check if this date is after another
   */
  isAfter(other: Tempus | Date | string | number): boolean {
    return this.compare(other) > 0;
  }

  /**
   * Check if this date equals another (to millisecond precision)
   */
  equals(other: Tempus | Date | string | number): boolean {
    return this.compare(other) === 0;
  }

  /**
   * Check if this date is the same as another in a specific unit
   */
  isSame(other: Tempus | Date | string | number, unit: Unit = 'millisecond'): boolean {
    const otherTempus = other instanceof Tempus ? other : new Tempus(other);
    return this.startOf(unit).equals(otherTempus.startOf(unit));
  }

  /**
   * Check if this date is between two dates
   */
  isBetween(
    start: Tempus | Date | string | number,
    end: Tempus | Date | string | number,
    inclusive: 'inclusive' | 'exclusive' | 'start' | 'end' = 'exclusive'
  ): boolean {
    const startTime = start instanceof Tempus ? start.timestamp : new Date(start).getTime();
    const endTime = end instanceof Tempus ? end.timestamp : new Date(end).getTime();

    switch (inclusive) {
      case 'inclusive':
        return this.timestamp >= startTime && this.timestamp <= endTime;
      case 'exclusive':
        return this.timestamp > startTime && this.timestamp < endTime;
      case 'start':
        return this.timestamp >= startTime && this.timestamp < endTime;
      case 'end':
        return this.timestamp > startTime && this.timestamp <= endTime;
    }
  }

  /**
   * Check if this date is today
   */
  isToday(): boolean {
    return this.isSame(Tempus.now(), 'day');
  }

  /**
   * Check if this date is yesterday
   */
  isYesterday(): boolean {
    return this.isSame(Tempus.now().subtract(1, 'day'), 'day');
  }

  /**
   * Check if this date is tomorrow
   */
  isTomorrow(): boolean {
    return this.isSame(Tempus.now().add(1, 'day'), 'day');
  }

  /**
   * Check if this date is in the past
   */
  isPast(): boolean {
    return this.isBefore(new Date());
  }

  /**
   * Check if this date is in the future
   */
  isFuture(): boolean {
    return this.isAfter(new Date());
  }

  /**
   * Check if this date is on a weekend (Saturday or Sunday)
   */
  isWeekend(): boolean {
    const day = this.dayOfWeek;
    return day === 0 || day === 6;
  }

  /**
   * Check if this date is on a weekday (Monday-Friday)
   */
  isWeekday(): boolean {
    return !this.isWeekend();
  }

  // ============ Difference Methods ============

  /**
   * Get the difference between this date and another in milliseconds
   */
  diff(other: Tempus | Date | string | number): number {
    const otherTime = other instanceof Tempus ? other.timestamp : new Date(other).getTime();
    return this.timestamp - otherTime;
  }

  /**
   * Get the difference between this date and another in a specific unit
   */
  diffIn(other: Tempus | Date | string | number, unit: Unit): number {
    const normalizedUnit = normalizeUnit(unit);
    const diff = this.diff(other);
    const otherTempus = other instanceof Tempus ? other : new Tempus(other);

    switch (normalizedUnit) {
      case 'year':
        return this.year - otherTempus.year;
      case 'month':
        return (this.year - otherTempus.year) * 12 + (this.month - otherTempus.month);
      case 'week':
        return Math.floor(diff / (1000 * 60 * 60 * 24 * 7));
      case 'day':
        return Math.floor(diff / (1000 * 60 * 60 * 24));
      case 'hour':
        return Math.floor(diff / (1000 * 60 * 60));
      case 'minute':
        return Math.floor(diff / (1000 * 60));
      case 'second':
        return Math.floor(diff / 1000);
      case 'millisecond':
        return diff;
      default:
        throw new Error(`Unknown unit: ${unit}`);
    }
  }

  // ============ Conversion Methods ============

  /**
   * Get the native Date object (a copy, to maintain immutability)
   */
  toDate(): Date {
    return new Date(this._date.getTime());
  }

  /**
   * Convert to ISO 8601 string
   */
  toISOString(): string {
    return this._date.toISOString();
  }

  /**
   * Convert to Unix timestamp (seconds)
   */
  toUnix(): number {
    return this.unix;
  }

  /**
   * Convert to object with all components
   */
  toObject(): DateTimeComponents {
    return {
      year: this.year,
      month: this.month,
      day: this.day,
      hour: this.hour,
      minute: this.minute,
      second: this.second,
      millisecond: this.millisecond,
    };
  }

  /**
   * Convert to JSON (ISO string)
   */
  toJSON(): string {
    return this.toISOString();
  }

  /**
   * Convert to primitive value (timestamp for numeric contexts)
   */
  valueOf(): number {
    return this.timestamp;
  }

  /**
   * Convert to string
   */
  toString(): string {
    return this._date.toString();
  }

  /**
   * Create a clone of this instance
   */
  clone(): Tempus {
    return new Tempus(this._date, { timezone: this._timezone, locale: this._locale });
  }

  /**
   * Create a new instance with different options
   */
  with(options: TempusOptions): Tempus {
    return new Tempus(this._date, { ...{ timezone: this._timezone, locale: this._locale }, ...options });
  }

  // ============ Iteration Helpers ============

  /**
   * Allow iteration in for...of loops
   */
  [Symbol.iterator](): Iterator<[string, number]> {
    const entries = Object.entries(this.toObject()) as [string, number][];
    let index = 0;
    return {
      next(): IteratorResult<[string, number]> {
        if (index < entries.length) {
          return { value: entries[index++]!, done: false };
        }
        return { value: undefined, done: true };
      },
    };
  }
}

// Default export for convenience
export default Tempus;
