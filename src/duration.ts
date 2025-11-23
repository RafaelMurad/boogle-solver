/**
 * Duration class for Tempus
 * Represents a length of time, inspired by Temporal.Duration
 */

import type { DurationComponents } from './types.js';
import { Tempus } from './tempus.js';
import {
  MS_PER_SECOND,
  MS_PER_MINUTE,
  MS_PER_HOUR,
  MS_PER_DAY,
  MS_PER_WEEK,
} from './constants.js';

/**
 * Immutable Duration class representing a length of time
 *
 * @example
 * ```ts
 * import { Duration } from 'tempus-time/duration';
 *
 * // Create from components
 * const duration = new Duration({ hours: 2, minutes: 30 });
 *
 * // Create from milliseconds
 * const fromMs = Duration.fromMilliseconds(3600000); // 1 hour
 *
 * // Parse ISO 8601 duration
 * const fromISO = Duration.fromISO('P1DT2H30M'); // 1 day, 2 hours, 30 minutes
 *
 * // Arithmetic
 * const doubled = duration.multiply(2);
 * const half = duration.divide(2);
 * ```
 */
export class Duration {
  readonly years: number;
  readonly months: number;
  readonly weeks: number;
  readonly days: number;
  readonly hours: number;
  readonly minutes: number;
  readonly seconds: number;
  readonly milliseconds: number;

  constructor(components: DurationComponents = {}) {
    this.years = components.years ?? 0;
    this.months = components.months ?? 0;
    this.weeks = components.weeks ?? 0;
    this.days = components.days ?? 0;
    this.hours = components.hours ?? 0;
    this.minutes = components.minutes ?? 0;
    this.seconds = components.seconds ?? 0;
    this.milliseconds = components.milliseconds ?? 0;

    Object.freeze(this);
  }

  // ============ Static Factory Methods ============

  /**
   * Create a zero duration
   */
  static zero(): Duration {
    return new Duration();
  }

  /**
   * Create a duration from milliseconds
   */
  static fromMilliseconds(ms: number): Duration {
    let remaining = Math.abs(ms);

    const weeks = Math.floor(remaining / MS_PER_WEEK);
    remaining %= MS_PER_WEEK;

    const days = Math.floor(remaining / MS_PER_DAY);
    remaining %= MS_PER_DAY;

    const hours = Math.floor(remaining / MS_PER_HOUR);
    remaining %= MS_PER_HOUR;

    const minutes = Math.floor(remaining / MS_PER_MINUTE);
    remaining %= MS_PER_MINUTE;

    const seconds = Math.floor(remaining / MS_PER_SECOND);
    remaining %= MS_PER_SECOND;

    const milliseconds = Math.round(remaining);

    return new Duration({ weeks, days, hours, minutes, seconds, milliseconds });
  }

  /**
   * Create a duration between two dates
   */
  static between(start: Tempus | Date | string | number, end: Tempus | Date | string | number): Duration {
    const startTempus = start instanceof Tempus ? start : new Tempus(start);
    const endTempus = end instanceof Tempus ? end : new Tempus(end);
    const diff = endTempus.diff(startTempus);
    return Duration.fromMilliseconds(diff);
  }

  /**
   * Parse an ISO 8601 duration string
   *
   * @example
   * ```ts
   * Duration.fromISO('P1Y2M3DT4H5M6S');
   * // { years: 1, months: 2, days: 3, hours: 4, minutes: 5, seconds: 6 }
   *
   * Duration.fromISO('PT1H30M');
   * // { hours: 1, minutes: 30 }
   *
   * Duration.fromISO('P1W');
   * // { weeks: 1 }
   * ```
   */
  static fromISO(iso: string): Duration {
    const regex = /^P(?:(\d+)Y)?(?:(\d+)M)?(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?)?$/;
    const match = iso.match(regex);

    if (!match) {
      throw new Error(`Invalid ISO 8601 duration: ${iso}`);
    }

    const years = match[1] ? parseInt(match[1], 10) : 0;
    const months = match[2] ? parseInt(match[2], 10) : 0;
    const weeks = match[3] ? parseInt(match[3], 10) : 0;
    const days = match[4] ? parseInt(match[4], 10) : 0;
    const hours = match[5] ? parseInt(match[5], 10) : 0;
    const minutes = match[6] ? parseInt(match[6], 10) : 0;
    const secondsFloat = match[7] ? parseFloat(match[7]) : 0;
    const seconds = Math.floor(secondsFloat);
    const milliseconds = Math.round((secondsFloat - seconds) * 1000);

    return new Duration({ years, months, weeks, days, hours, minutes, seconds, milliseconds });
  }

  /**
   * Create duration from a human-readable string
   *
   * @example
   * ```ts
   * Duration.fromHuman('2 hours 30 minutes');
   * Duration.fromHuman('1 day, 5 hours');
   * Duration.fromHuman('1y 2m 3d');
   * ```
   */
  static fromHuman(input: string): Duration {
    const components: DurationComponents = {};

    const patterns: Array<{ pattern: RegExp; key: keyof DurationComponents }> = [
      { pattern: /(\d+)\s*(?:years?|yrs?|y)/gi, key: 'years' },
      { pattern: /(\d+)\s*(?:months?|mos?|M)/g, key: 'months' },
      { pattern: /(\d+)\s*(?:weeks?|wks?|w)/gi, key: 'weeks' },
      { pattern: /(\d+)\s*(?:days?|d)/gi, key: 'days' },
      { pattern: /(\d+)\s*(?:hours?|hrs?|h)/gi, key: 'hours' },
      { pattern: /(\d+)\s*(?:minutes?|mins?|m)(?![os])/gi, key: 'minutes' },
      { pattern: /(\d+)\s*(?:seconds?|secs?|s)/gi, key: 'seconds' },
      { pattern: /(\d+)\s*(?:milliseconds?|ms)/gi, key: 'milliseconds' },
    ];

    for (const { pattern, key } of patterns) {
      const matches = input.matchAll(pattern);
      for (const match of matches) {
        const value = parseInt(match[1] ?? '0', 10);
        components[key] = (components[key] ?? 0) + value;
      }
    }

    return new Duration(components);
  }

  // ============ Getters ============

  /**
   * Get total duration in milliseconds (approximation for months/years)
   */
  get totalMilliseconds(): number {
    return (
      this.years * 365.25 * MS_PER_DAY +
      this.months * 30.4375 * MS_PER_DAY +
      this.weeks * MS_PER_WEEK +
      this.days * MS_PER_DAY +
      this.hours * MS_PER_HOUR +
      this.minutes * MS_PER_MINUTE +
      this.seconds * MS_PER_SECOND +
      this.milliseconds
    );
  }

  /**
   * Get total duration in seconds
   */
  get totalSeconds(): number {
    return this.totalMilliseconds / 1000;
  }

  /**
   * Get total duration in minutes
   */
  get totalMinutes(): number {
    return this.totalMilliseconds / MS_PER_MINUTE;
  }

  /**
   * Get total duration in hours
   */
  get totalHours(): number {
    return this.totalMilliseconds / MS_PER_HOUR;
  }

  /**
   * Get total duration in days
   */
  get totalDays(): number {
    return this.totalMilliseconds / MS_PER_DAY;
  }

  /**
   * Check if the duration is zero
   */
  get isZero(): boolean {
    return (
      this.years === 0 &&
      this.months === 0 &&
      this.weeks === 0 &&
      this.days === 0 &&
      this.hours === 0 &&
      this.minutes === 0 &&
      this.seconds === 0 &&
      this.milliseconds === 0
    );
  }

  // ============ Arithmetic Methods ============

  /**
   * Add another duration to this one
   */
  add(other: Duration | DurationComponents): Duration {
    const otherDuration = other instanceof Duration ? other : new Duration(other);
    return new Duration({
      years: this.years + otherDuration.years,
      months: this.months + otherDuration.months,
      weeks: this.weeks + otherDuration.weeks,
      days: this.days + otherDuration.days,
      hours: this.hours + otherDuration.hours,
      minutes: this.minutes + otherDuration.minutes,
      seconds: this.seconds + otherDuration.seconds,
      milliseconds: this.milliseconds + otherDuration.milliseconds,
    });
  }

  /**
   * Subtract another duration from this one
   */
  subtract(other: Duration | DurationComponents): Duration {
    const otherDuration = other instanceof Duration ? other : new Duration(other);
    return new Duration({
      years: this.years - otherDuration.years,
      months: this.months - otherDuration.months,
      weeks: this.weeks - otherDuration.weeks,
      days: this.days - otherDuration.days,
      hours: this.hours - otherDuration.hours,
      minutes: this.minutes - otherDuration.minutes,
      seconds: this.seconds - otherDuration.seconds,
      milliseconds: this.milliseconds - otherDuration.milliseconds,
    });
  }

  /**
   * Multiply this duration by a factor
   */
  multiply(factor: number): Duration {
    return new Duration({
      years: this.years * factor,
      months: this.months * factor,
      weeks: this.weeks * factor,
      days: this.days * factor,
      hours: this.hours * factor,
      minutes: this.minutes * factor,
      seconds: this.seconds * factor,
      milliseconds: this.milliseconds * factor,
    });
  }

  /**
   * Divide this duration by a factor
   */
  divide(factor: number): Duration {
    if (factor === 0) {
      throw new Error('Cannot divide duration by zero');
    }
    return new Duration({
      years: this.years / factor,
      months: this.months / factor,
      weeks: this.weeks / factor,
      days: this.days / factor,
      hours: this.hours / factor,
      minutes: this.minutes / factor,
      seconds: this.seconds / factor,
      milliseconds: this.milliseconds / factor,
    });
  }

  /**
   * Get the absolute value of this duration
   */
  abs(): Duration {
    return new Duration({
      years: Math.abs(this.years),
      months: Math.abs(this.months),
      weeks: Math.abs(this.weeks),
      days: Math.abs(this.days),
      hours: Math.abs(this.hours),
      minutes: Math.abs(this.minutes),
      seconds: Math.abs(this.seconds),
      milliseconds: Math.abs(this.milliseconds),
    });
  }

  /**
   * Negate this duration
   */
  negate(): Duration {
    return this.multiply(-1);
  }

  /**
   * Normalize the duration (convert overflow values)
   * For example, 90 minutes becomes 1 hour 30 minutes
   */
  normalize(): Duration {
    let ms = this.milliseconds;
    let s = this.seconds;
    let m = this.minutes;
    let h = this.hours;
    let d = this.days + this.weeks * 7;
    let mo = this.months;
    let y = this.years;

    // Normalize milliseconds -> seconds
    s += Math.floor(ms / 1000);
    ms = ms % 1000;

    // Normalize seconds -> minutes
    m += Math.floor(s / 60);
    s = s % 60;

    // Normalize minutes -> hours
    h += Math.floor(m / 60);
    m = m % 60;

    // Normalize hours -> days
    d += Math.floor(h / 24);
    h = h % 24;

    // Normalize months -> years
    y += Math.floor(mo / 12);
    mo = mo % 12;

    return new Duration({
      years: y,
      months: mo,
      weeks: 0,
      days: d,
      hours: h,
      minutes: m,
      seconds: s,
      milliseconds: ms,
    });
  }

  // ============ Comparison Methods ============

  /**
   * Compare this duration with another
   * @returns -1 if this is shorter, 0 if equal, 1 if longer
   */
  compare(other: Duration | DurationComponents): -1 | 0 | 1 {
    const otherDuration = other instanceof Duration ? other : new Duration(other);
    const diff = this.totalMilliseconds - otherDuration.totalMilliseconds;
    if (diff < 0) return -1;
    if (diff > 0) return 1;
    return 0;
  }

  /**
   * Check if this duration equals another
   */
  equals(other: Duration | DurationComponents): boolean {
    return this.compare(other) === 0;
  }

  // ============ Conversion Methods ============

  /**
   * Convert to ISO 8601 duration string
   */
  toISO(): string {
    const parts: string[] = ['P'];

    if (this.years) parts.push(`${this.years}Y`);
    if (this.months) parts.push(`${this.months}M`);
    if (this.weeks) parts.push(`${this.weeks}W`);
    if (this.days) parts.push(`${this.days}D`);

    const hasTime = this.hours || this.minutes || this.seconds || this.milliseconds;
    if (hasTime) {
      parts.push('T');
      if (this.hours) parts.push(`${this.hours}H`);
      if (this.minutes) parts.push(`${this.minutes}M`);
      if (this.seconds || this.milliseconds) {
        const totalSeconds = this.seconds + this.milliseconds / 1000;
        parts.push(`${totalSeconds}S`);
      }
    }

    // If duration is zero, return PT0S
    if (parts.length === 1) {
      return 'PT0S';
    }

    return parts.join('');
  }

  /**
   * Convert to object
   */
  toObject(): DurationComponents {
    return {
      years: this.years,
      months: this.months,
      weeks: this.weeks,
      days: this.days,
      hours: this.hours,
      minutes: this.minutes,
      seconds: this.seconds,
      milliseconds: this.milliseconds,
    };
  }

  /**
   * Convert to human-readable string
   */
  toHuman(options: { maxUnits?: number; short?: boolean } = {}): string {
    const { maxUnits = 2, short = false } = options;
    const parts: string[] = [];

    const units: Array<{ value: number; singular: string; plural: string; short: string }> = [
      { value: this.years, singular: 'year', plural: 'years', short: 'y' },
      { value: this.months, singular: 'month', plural: 'months', short: 'mo' },
      { value: this.weeks, singular: 'week', plural: 'weeks', short: 'w' },
      { value: this.days, singular: 'day', plural: 'days', short: 'd' },
      { value: this.hours, singular: 'hour', plural: 'hours', short: 'h' },
      { value: this.minutes, singular: 'minute', plural: 'minutes', short: 'm' },
      { value: this.seconds, singular: 'second', plural: 'seconds', short: 's' },
      { value: this.milliseconds, singular: 'millisecond', plural: 'milliseconds', short: 'ms' },
    ];

    for (const unit of units) {
      if (unit.value !== 0 && parts.length < maxUnits) {
        if (short) {
          parts.push(`${Math.round(unit.value)}${unit.short}`);
        } else {
          const label = Math.abs(unit.value) === 1 ? unit.singular : unit.plural;
          parts.push(`${Math.round(unit.value)} ${label}`);
        }
      }
    }

    if (parts.length === 0) {
      return short ? '0s' : '0 seconds';
    }

    return parts.join(short ? ' ' : ', ');
  }

  /**
   * Convert to JSON
   */
  toJSON(): string {
    return this.toISO();
  }

  /**
   * Convert to string
   */
  toString(): string {
    return this.toHuman();
  }

  /**
   * Convert to primitive value (total milliseconds)
   */
  valueOf(): number {
    return this.totalMilliseconds;
  }
}

// ============ Functional Helpers ============

/**
 * Create a duration of specified years
 */
export function years(n: number): Duration {
  return new Duration({ years: n });
}

/**
 * Create a duration of specified months
 */
export function months(n: number): Duration {
  return new Duration({ months: n });
}

/**
 * Create a duration of specified weeks
 */
export function weeks(n: number): Duration {
  return new Duration({ weeks: n });
}

/**
 * Create a duration of specified days
 */
export function days(n: number): Duration {
  return new Duration({ days: n });
}

/**
 * Create a duration of specified hours
 */
export function hours(n: number): Duration {
  return new Duration({ hours: n });
}

/**
 * Create a duration of specified minutes
 */
export function minutes(n: number): Duration {
  return new Duration({ minutes: n });
}

/**
 * Create a duration of specified seconds
 */
export function seconds(n: number): Duration {
  return new Duration({ seconds: n });
}

/**
 * Create a duration of specified milliseconds
 */
export function milliseconds(n: number): Duration {
  return new Duration({ milliseconds: n });
}
