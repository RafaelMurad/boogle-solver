import { Duration, days, hours, minutes, seconds } from '../src/duration';
import { Tempus } from '../src/tempus';

describe('Duration', () => {
  describe('Constructor', () => {
    it('should create empty duration with no arguments', () => {
      const duration = new Duration();

      expect(duration.isZero).toBe(true);
    });

    it('should create duration from components', () => {
      const duration = new Duration({
        years: 1,
        months: 2,
        days: 3,
        hours: 4,
        minutes: 5,
        seconds: 6,
        milliseconds: 7,
      });

      expect(duration.years).toBe(1);
      expect(duration.months).toBe(2);
      expect(duration.days).toBe(3);
      expect(duration.hours).toBe(4);
      expect(duration.minutes).toBe(5);
      expect(duration.seconds).toBe(6);
      expect(duration.milliseconds).toBe(7);
    });
  });

  describe('Static Factory Methods', () => {
    it('Duration.zero() should create zero duration', () => {
      const duration = Duration.zero();

      expect(duration.isZero).toBe(true);
    });

    it('Duration.fromMilliseconds() should create from ms', () => {
      const duration = Duration.fromMilliseconds(90061001);

      expect(duration.days).toBe(1);
      expect(duration.hours).toBe(1);
      expect(duration.minutes).toBe(1);
      expect(duration.seconds).toBe(1);
      expect(duration.milliseconds).toBe(1);
    });

    it('Duration.between() should calculate duration between dates', () => {
      const start = new Tempus('2024-01-15T10:00:00Z');
      const end = new Tempus('2024-01-16T12:30:00Z');

      const duration = Duration.between(start, end);

      expect(duration.days).toBe(1);
      expect(duration.hours).toBe(2);
      expect(duration.minutes).toBe(30);
    });

    it('Duration.fromISO() should parse ISO 8601 duration', () => {
      const duration = Duration.fromISO('P1Y2M3DT4H5M6S');

      expect(duration.years).toBe(1);
      expect(duration.months).toBe(2);
      expect(duration.days).toBe(3);
      expect(duration.hours).toBe(4);
      expect(duration.minutes).toBe(5);
      expect(duration.seconds).toBe(6);
    });

    it('Duration.fromISO() should parse time-only duration', () => {
      const duration = Duration.fromISO('PT2H30M');

      expect(duration.hours).toBe(2);
      expect(duration.minutes).toBe(30);
    });

    it('Duration.fromISO() should parse week duration', () => {
      const duration = Duration.fromISO('P2W');

      expect(duration.weeks).toBe(2);
    });

    it('Duration.fromHuman() should parse human readable string', () => {
      const duration = Duration.fromHuman('2 hours 30 minutes');

      expect(duration.hours).toBe(2);
      expect(duration.minutes).toBe(30);
    });

    it('Duration.fromHuman() should parse short format', () => {
      const duration = Duration.fromHuman('1d 5h 30m');

      expect(duration.days).toBe(1);
      expect(duration.hours).toBe(5);
      expect(duration.minutes).toBe(30);
    });
  });

  describe('Getters', () => {
    it('totalMilliseconds should calculate total', () => {
      const duration = new Duration({ hours: 1, minutes: 30 });

      expect(duration.totalMilliseconds).toBe(5400000);
    });

    it('totalHours should calculate total', () => {
      const duration = new Duration({ days: 1, hours: 12 });

      expect(duration.totalHours).toBe(36);
    });

    it('isZero should return true for zero duration', () => {
      expect(new Duration().isZero).toBe(true);
      expect(new Duration({ hours: 1 }).isZero).toBe(false);
    });
  });

  describe('Arithmetic Methods', () => {
    it('add() should add durations', () => {
      const d1 = new Duration({ hours: 2 });
      const d2 = new Duration({ hours: 3, minutes: 30 });

      const result = d1.add(d2);

      expect(result.hours).toBe(5);
      expect(result.minutes).toBe(30);
    });

    it('subtract() should subtract durations', () => {
      const d1 = new Duration({ hours: 5, minutes: 30 });
      const d2 = new Duration({ hours: 2 });

      const result = d1.subtract(d2);

      expect(result.hours).toBe(3);
      expect(result.minutes).toBe(30);
    });

    it('multiply() should multiply duration', () => {
      const duration = new Duration({ hours: 2 });

      const result = duration.multiply(3);

      expect(result.hours).toBe(6);
    });

    it('divide() should divide duration', () => {
      const duration = new Duration({ hours: 6 });

      const result = duration.divide(2);

      expect(result.hours).toBe(3);
    });

    it('abs() should return absolute value', () => {
      const duration = new Duration({ hours: -5 });

      expect(duration.abs().hours).toBe(5);
    });

    it('negate() should negate duration', () => {
      const duration = new Duration({ hours: 5 });

      expect(duration.negate().hours).toBe(-5);
    });

    it('normalize() should normalize overflow values', () => {
      const duration = new Duration({ minutes: 90, seconds: 120 });

      const normalized = duration.normalize();

      expect(normalized.hours).toBe(1);
      expect(normalized.minutes).toBe(32);
      expect(normalized.seconds).toBe(0);
    });
  });

  describe('Comparison Methods', () => {
    it('compare() should compare durations', () => {
      const d1 = new Duration({ hours: 2 });
      const d2 = new Duration({ hours: 3 });

      expect(d1.compare(d2)).toBe(-1);
      expect(d2.compare(d1)).toBe(1);
      expect(d1.compare(d1)).toBe(0);
    });

    it('equals() should check equality', () => {
      const d1 = new Duration({ hours: 2 });
      const d2 = new Duration({ minutes: 120 });

      expect(d1.equals(d2)).toBe(true);
    });
  });

  describe('Conversion Methods', () => {
    it('toISO() should return ISO 8601 string', () => {
      const duration = new Duration({ days: 1, hours: 2, minutes: 30 });

      expect(duration.toISO()).toBe('P1DT2H30M');
    });

    it('toISO() should return PT0S for zero duration', () => {
      expect(Duration.zero().toISO()).toBe('PT0S');
    });

    it('toHuman() should return human readable string', () => {
      const duration = new Duration({ hours: 2, minutes: 30 });

      expect(duration.toHuman()).toBe('2 hours, 30 minutes');
    });

    it('toHuman() with short option should use abbreviations', () => {
      const duration = new Duration({ hours: 2, minutes: 30 });

      expect(duration.toHuman({ short: true })).toBe('2h 30m');
    });

    it('toHuman() with maxUnits should limit output', () => {
      const duration = new Duration({ hours: 2, minutes: 30, seconds: 45 });

      expect(duration.toHuman({ maxUnits: 1 })).toBe('2 hours');
    });
  });

  describe('Functional Helpers', () => {
    it('days() should create days duration', () => {
      expect(days(5).days).toBe(5);
    });

    it('hours() should create hours duration', () => {
      expect(hours(3).hours).toBe(3);
    });

    it('minutes() should create minutes duration', () => {
      expect(minutes(30).minutes).toBe(30);
    });

    it('seconds() should create seconds duration', () => {
      expect(seconds(45).seconds).toBe(45);
    });
  });

  describe('Immutability', () => {
    it('should not mutate original duration', () => {
      const original = new Duration({ hours: 2 });
      const modified = original.add({ hours: 1 });

      expect(original.hours).toBe(2);
      expect(modified.hours).toBe(3);
    });
  });
});
