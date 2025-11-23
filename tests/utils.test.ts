import {
  isValidDate,
  isLeapYear,
  getDaysInMonth,
  getDaysInYear,
  isDateExists,
  add,
  subtract,
  startOf,
  endOf,
  diff,
  isBefore,
  isAfter,
  isEqual,
  isSame,
  min,
  max,
  clamp,
  isWeekend,
  isWeekday,
  interval,
  isWithinInterval,
  areIntervalsOverlapping,
  range,
  eachDayOfMonth,
  getYear,
  getMonth,
  getDay,
  set,
} from '../src/utils';
import { Tempus } from '../src/tempus';

describe('Utils', () => {
  describe('Validation', () => {
    it('isValidDate() should validate Date objects', () => {
      expect(isValidDate(new Date())).toBe(true);
      expect(isValidDate(new Date('invalid'))).toBe(false);
      expect(isValidDate('2024-01-15')).toBe(false);
      expect(isValidDate(null)).toBe(false);
    });

    it('isLeapYear() should identify leap years', () => {
      expect(isLeapYear(2024)).toBe(true);
      expect(isLeapYear(2023)).toBe(false);
      expect(isLeapYear(2000)).toBe(true);
      expect(isLeapYear(1900)).toBe(false);
    });

    it('getDaysInMonth() should return correct days', () => {
      expect(getDaysInMonth(2024, 1)).toBe(31);
      expect(getDaysInMonth(2024, 2)).toBe(29);
      expect(getDaysInMonth(2023, 2)).toBe(28);
      expect(getDaysInMonth(2024, 4)).toBe(30);
    });

    it('getDaysInYear() should return correct days', () => {
      expect(getDaysInYear(2024)).toBe(366);
      expect(getDaysInYear(2023)).toBe(365);
    });

    it('isDateExists() should validate date combinations', () => {
      expect(isDateExists(2024, 2, 29)).toBe(true);
      expect(isDateExists(2023, 2, 29)).toBe(false);
      expect(isDateExists(2024, 2, 30)).toBe(false);
      expect(isDateExists(2024, 13, 1)).toBe(false);
      expect(isDateExists(2024, 1, 0)).toBe(false);
    });
  });

  describe('Manipulation', () => {
    const base = new Tempus({ year: 2024, month: 1, day: 15, hour: 12 });

    it('add() should add time', () => {
      const result = add(base, 5, 'day');

      expect(result.day).toBe(20);
    });

    it('subtract() should subtract time', () => {
      const result = subtract(base, 5, 'day');

      expect(result.day).toBe(10);
    });

    it('startOf() should get start of unit', () => {
      const result = startOf(base, 'month');

      expect(result.day).toBe(1);
      expect(result.hour).toBe(0);
    });

    it('endOf() should get end of unit', () => {
      const result = endOf(base, 'month');

      expect(result.day).toBe(31);
      expect(result.hour).toBe(23);
    });

    it('diff() should calculate difference', () => {
      const date1 = new Tempus('2024-01-15');
      const date2 = new Tempus('2024-01-20');

      expect(diff(date2, date1, 'day')).toBe(5);
    });
  });

  describe('Comparison', () => {
    const date1 = new Tempus('2024-01-15');
    const date2 = new Tempus('2024-01-20');
    const date3 = new Tempus('2024-01-15');

    it('isBefore() should compare dates', () => {
      expect(isBefore(date1, date2)).toBe(true);
      expect(isBefore(date2, date1)).toBe(false);
    });

    it('isAfter() should compare dates', () => {
      expect(isAfter(date2, date1)).toBe(true);
      expect(isAfter(date1, date2)).toBe(false);
    });

    it('isEqual() should check equality', () => {
      expect(isEqual(date1, date3)).toBe(true);
      expect(isEqual(date1, date2)).toBe(false);
    });

    it('isSame() should check same unit', () => {
      expect(isSame(date1, date2, 'month')).toBe(true);
      expect(isSame(date1, date2, 'day')).toBe(false);
    });

    it('min() should return earliest date', () => {
      const result = min(date1, date2);

      expect(result.equals(date1)).toBe(true);
    });

    it('max() should return latest date', () => {
      const result = max(date1, date2);

      expect(result.equals(date2)).toBe(true);
    });

    it('clamp() should constrain date to range', () => {
      const start = new Tempus('2024-01-10');
      const end = new Tempus('2024-01-20');

      expect(clamp(date1, start, end).equals(date1)).toBe(true);

      const early = new Tempus('2024-01-05');
      expect(clamp(early, start, end).equals(start)).toBe(true);

      const late = new Tempus('2024-01-25');
      expect(clamp(late, start, end).equals(end)).toBe(true);
    });
  });

  describe('Queries', () => {
    it('isWeekend() should identify weekends', () => {
      const saturday = new Tempus('2024-01-13');
      const sunday = new Tempus('2024-01-14');
      const monday = new Tempus('2024-01-15');

      expect(isWeekend(saturday)).toBe(true);
      expect(isWeekend(sunday)).toBe(true);
      expect(isWeekend(monday)).toBe(false);
    });

    it('isWeekday() should identify weekdays', () => {
      const saturday = new Tempus('2024-01-13');
      const monday = new Tempus('2024-01-15');

      expect(isWeekday(saturday)).toBe(false);
      expect(isWeekday(monday)).toBe(true);
    });
  });

  describe('Intervals', () => {
    const start = new Tempus('2024-01-10');
    const end = new Tempus('2024-01-20');
    const int = interval(start, end);

    it('interval() should create interval', () => {
      expect(int.start).toBeInstanceOf(Date);
      expect(int.end).toBeInstanceOf(Date);
    });

    it('isWithinInterval() should check containment', () => {
      expect(isWithinInterval(new Tempus('2024-01-15'), int)).toBe(true);
      expect(isWithinInterval(new Tempus('2024-01-05'), int)).toBe(false);
      expect(isWithinInterval(new Tempus('2024-01-10'), int)).toBe(true);
    });

    it('areIntervalsOverlapping() should detect overlap', () => {
      const int2 = interval(new Tempus('2024-01-15'), new Tempus('2024-01-25'));
      const int3 = interval(new Tempus('2024-01-25'), new Tempus('2024-01-30'));

      expect(areIntervalsOverlapping(int, int2)).toBe(true);
      expect(areIntervalsOverlapping(int, int3)).toBe(false);
    });
  });

  describe('Range Generation', () => {
    it('range() should generate date array', () => {
      const dates = range('2024-01-01', '2024-01-05', 'day');

      expect(dates).toHaveLength(5);
      expect(dates[0]!.day).toBe(1);
      expect(dates[4]!.day).toBe(5);
    });

    it('range() should support step amount', () => {
      const dates = range('2024-01-01', '2024-01-10', 'day', 2);

      expect(dates).toHaveLength(5);
      expect(dates[0]!.day).toBe(1);
      expect(dates[1]!.day).toBe(3);
    });

    it('eachDayOfMonth() should generate month days', () => {
      const days = eachDayOfMonth(2024, 1);

      expect(days).toHaveLength(31);
      expect(days[0]!.day).toBe(1);
      expect(days[30]!.day).toBe(31);
    });

    it('eachDayOfMonth() should handle February leap year', () => {
      const days = eachDayOfMonth(2024, 2);

      expect(days).toHaveLength(29);
    });
  });

  describe('Getters', () => {
    const date = new Tempus({ year: 2024, month: 3, day: 15, hour: 14, minute: 30 });

    it('getYear() should return year', () => {
      expect(getYear(date)).toBe(2024);
    });

    it('getMonth() should return month', () => {
      expect(getMonth(date)).toBe(3);
    });

    it('getDay() should return day', () => {
      expect(getDay(date)).toBe(15);
    });
  });

  describe('Setters', () => {
    it('set() should set component', () => {
      const date = new Tempus({ year: 2024, month: 1, day: 15 });
      const result = set(date, 'day', 20);

      expect(result.day).toBe(20);
      expect(date.day).toBe(15); // Original unchanged
    });
  });
});
