import { Tempus } from '../src/tempus';

describe('Tempus', () => {
  describe('Constructor', () => {
    it('should create instance with no arguments (current time)', () => {
      const before = Date.now();
      const tempus = new Tempus();
      const after = Date.now();

      expect(tempus.timestamp).toBeGreaterThanOrEqual(before);
      expect(tempus.timestamp).toBeLessThanOrEqual(after);
    });

    it('should create instance from Date object', () => {
      const date = new Date('2024-01-15T10:30:00Z');
      const tempus = new Tempus(date);

      expect(tempus.toISOString()).toBe('2024-01-15T10:30:00.000Z');
    });

    it('should create instance from ISO string', () => {
      const tempus = new Tempus('2024-01-15T10:30:00Z');

      expect(tempus.year).toBe(2024);
      expect(tempus.month).toBe(1);
      expect(tempus.day).toBe(15);
    });

    it('should create instance from timestamp', () => {
      const timestamp = 1705315800000;
      const tempus = new Tempus(timestamp);

      expect(tempus.timestamp).toBe(timestamp);
    });

    it('should create instance from components', () => {
      const tempus = new Tempus({
        year: 2024,
        month: 1,
        day: 15,
        hour: 10,
        minute: 30,
        second: 45,
        millisecond: 500,
      });

      expect(tempus.year).toBe(2024);
      expect(tempus.month).toBe(1);
      expect(tempus.day).toBe(15);
      expect(tempus.hour).toBe(10);
      expect(tempus.minute).toBe(30);
      expect(tempus.second).toBe(45);
      expect(tempus.millisecond).toBe(500);
    });

    it('should throw on invalid date', () => {
      expect(() => new Tempus('invalid')).toThrow('Invalid date');
    });
  });

  describe('Static Factory Methods', () => {
    it('Tempus.now() should return current time', () => {
      const before = Date.now();
      const tempus = Tempus.now();
      const after = Date.now();

      expect(tempus.timestamp).toBeGreaterThanOrEqual(before);
      expect(tempus.timestamp).toBeLessThanOrEqual(after);
    });

    it('Tempus.fromUnix() should create from Unix timestamp', () => {
      const tempus = Tempus.fromUnix(1705315800);

      expect(tempus.timestamp).toBe(1705315800000);
    });

    it('Tempus.today() should return start of today', () => {
      const today = Tempus.today();

      expect(today.hour).toBe(0);
      expect(today.minute).toBe(0);
      expect(today.second).toBe(0);
      expect(today.millisecond).toBe(0);
    });

    it('Tempus.from() should create from components', () => {
      const tempus = Tempus.from({ year: 2024, month: 6, day: 15 });

      expect(tempus.year).toBe(2024);
      expect(tempus.month).toBe(6);
      expect(tempus.day).toBe(15);
    });

    it('Tempus.min() should return earliest date', () => {
      const date1 = new Tempus('2024-01-15');
      const date2 = new Tempus('2024-01-10');
      const date3 = new Tempus('2024-01-20');

      const min = Tempus.min(date1, date2, date3);

      expect(min.equals(date2)).toBe(true);
    });

    it('Tempus.max() should return latest date', () => {
      const date1 = new Tempus('2024-01-15');
      const date2 = new Tempus('2024-01-10');
      const date3 = new Tempus('2024-01-20');

      const max = Tempus.max(date1, date2, date3);

      expect(max.equals(date3)).toBe(true);
    });
  });

  describe('Getters', () => {
    const tempus = new Tempus({ year: 2024, month: 3, day: 15, hour: 14, minute: 30, second: 45, millisecond: 123 });

    it('should return correct year', () => {
      expect(tempus.year).toBe(2024);
    });

    it('should return correct month (1-indexed)', () => {
      expect(tempus.month).toBe(3);
    });

    it('should return correct day', () => {
      expect(tempus.day).toBe(15);
    });

    it('should return correct hour', () => {
      expect(tempus.hour).toBe(14);
    });

    it('should return correct minute', () => {
      expect(tempus.minute).toBe(30);
    });

    it('should return correct second', () => {
      expect(tempus.second).toBe(45);
    });

    it('should return correct millisecond', () => {
      expect(tempus.millisecond).toBe(123);
    });

    it('should return correct dayOfWeek', () => {
      // March 15, 2024 is a Friday
      expect(tempus.dayOfWeek).toBe(5);
    });

    it('should return correct quarter', () => {
      expect(tempus.quarter).toBe(1);
    });

    it('should identify leap year correctly', () => {
      expect(tempus.isLeapYear).toBe(true);
      expect(new Tempus({ year: 2023, month: 1, day: 1 }).isLeapYear).toBe(false);
    });

    it('should return correct daysInMonth', () => {
      expect(tempus.daysInMonth).toBe(31);
      expect(new Tempus({ year: 2024, month: 2, day: 1 }).daysInMonth).toBe(29);
      expect(new Tempus({ year: 2023, month: 2, day: 1 }).daysInMonth).toBe(28);
    });

    it('should return correct daysInYear', () => {
      expect(tempus.daysInYear).toBe(366);
      expect(new Tempus({ year: 2023, month: 1, day: 1 }).daysInYear).toBe(365);
    });
  });

  describe('Manipulation Methods', () => {
    const base = new Tempus({ year: 2024, month: 1, day: 15, hour: 12, minute: 30 });

    it('add() should return new instance', () => {
      const result = base.add(1, 'day');

      expect(result).not.toBe(base);
      expect(result.day).toBe(16);
      expect(base.day).toBe(15); // Original unchanged
    });

    it('add() should work with different units', () => {
      expect(base.add(1, 'year').year).toBe(2025);
      expect(base.add(2, 'month').month).toBe(3);
      expect(base.add(1, 'week').day).toBe(22);
      expect(base.add(5, 'hour').hour).toBe(17);
      expect(base.add(15, 'minute').minute).toBe(45);
      expect(base.add(30, 'second').second).toBe(30);
    });

    it('add() should work with unit aliases', () => {
      expect(base.add(1, 'y').year).toBe(2025);
      expect(base.add(1, 'd').day).toBe(16);
      expect(base.add(1, 'h').hour).toBe(13);
    });

    it('subtract() should subtract time', () => {
      expect(base.subtract(1, 'day').day).toBe(14);
      expect(base.subtract(1, 'month').month).toBe(12);
      expect(base.subtract(1, 'month').year).toBe(2023);
    });

    it('set() should set specific component', () => {
      const result = base.set('day', 20);

      expect(result.day).toBe(20);
      expect(base.day).toBe(15); // Original unchanged
    });

    it('startOf() should return start of unit', () => {
      expect(base.startOf('day').hour).toBe(0);
      expect(base.startOf('day').minute).toBe(0);
      expect(base.startOf('month').day).toBe(1);
      expect(base.startOf('year').month).toBe(1);
      expect(base.startOf('year').day).toBe(1);
    });

    it('endOf() should return end of unit', () => {
      expect(base.endOf('day').hour).toBe(23);
      expect(base.endOf('day').minute).toBe(59);
      expect(base.endOf('day').second).toBe(59);
      expect(base.endOf('month').day).toBe(31);
      expect(base.endOf('year').month).toBe(12);
      expect(base.endOf('year').day).toBe(31);
    });
  });

  describe('Comparison Methods', () => {
    const date1 = new Tempus('2024-01-15T10:00:00Z');
    const date2 = new Tempus('2024-01-15T10:00:00Z');
    const date3 = new Tempus('2024-01-16T10:00:00Z');

    it('compare() should return correct comparison', () => {
      expect(date1.compare(date2)).toBe(0);
      expect(date1.compare(date3)).toBe(-1);
      expect(date3.compare(date1)).toBe(1);
    });

    it('isBefore() should check if date is before', () => {
      expect(date1.isBefore(date3)).toBe(true);
      expect(date3.isBefore(date1)).toBe(false);
      expect(date1.isBefore(date2)).toBe(false);
    });

    it('isAfter() should check if date is after', () => {
      expect(date3.isAfter(date1)).toBe(true);
      expect(date1.isAfter(date3)).toBe(false);
      expect(date1.isAfter(date2)).toBe(false);
    });

    it('equals() should check equality', () => {
      expect(date1.equals(date2)).toBe(true);
      expect(date1.equals(date3)).toBe(false);
    });

    it('isSame() should check same unit', () => {
      expect(date1.isSame(date3, 'month')).toBe(true);
      expect(date1.isSame(date3, 'day')).toBe(false);
    });

    it('isBetween() should check if between dates', () => {
      const middle = new Tempus('2024-01-15T15:00:00Z');

      expect(middle.isBetween(date1, date3, 'exclusive')).toBe(true);
      expect(date1.isBetween(date1, date3, 'inclusive')).toBe(true);
      expect(date1.isBetween(date1, date3, 'exclusive')).toBe(false);
    });

    it('isWeekend() and isWeekday() should work correctly', () => {
      const saturday = new Tempus('2024-01-13'); // Saturday
      const monday = new Tempus('2024-01-15'); // Monday

      expect(saturday.isWeekend()).toBe(true);
      expect(saturday.isWeekday()).toBe(false);
      expect(monday.isWeekend()).toBe(false);
      expect(monday.isWeekday()).toBe(true);
    });
  });

  describe('Difference Methods', () => {
    const date1 = new Tempus('2024-01-15T10:00:00Z');
    const date2 = new Tempus('2024-01-16T12:30:00Z');

    it('diff() should return difference in milliseconds', () => {
      const diff = date2.diff(date1);

      expect(diff).toBe((26.5 * 60 * 60 * 1000)); // 26.5 hours in ms
    });

    it('diffIn() should return difference in specified unit', () => {
      expect(date2.diffIn(date1, 'day')).toBe(1);
      expect(date2.diffIn(date1, 'hour')).toBe(26);
    });
  });

  describe('Conversion Methods', () => {
    const tempus = new Tempus('2024-01-15T10:30:00.000Z');

    it('toDate() should return Date copy', () => {
      const date = tempus.toDate();

      expect(date).toBeInstanceOf(Date);
      expect(date.getTime()).toBe(tempus.timestamp);

      // Should be a copy
      date.setFullYear(2000);
      expect(tempus.year).toBe(2024);
    });

    it('toISOString() should return ISO string', () => {
      expect(tempus.toISOString()).toBe('2024-01-15T10:30:00.000Z');
    });

    it('toUnix() should return Unix timestamp', () => {
      expect(tempus.toUnix()).toBe(Math.floor(tempus.timestamp / 1000));
    });

    it('toObject() should return components object', () => {
      const obj = tempus.toObject();

      expect(obj.year).toBe(2024);
      expect(obj.month).toBe(1);
      expect(obj.day).toBe(15);
    });

    it('toJSON() should return ISO string', () => {
      expect(tempus.toJSON()).toBe(tempus.toISOString());
    });

    it('valueOf() should return timestamp', () => {
      expect(tempus.valueOf()).toBe(tempus.timestamp);
    });

    it('clone() should create copy', () => {
      const clone = tempus.clone();

      expect(clone).not.toBe(tempus);
      expect(clone.equals(tempus)).toBe(true);
    });
  });

  describe('Immutability', () => {
    it('should not mutate original instance', () => {
      const original = new Tempus('2024-01-15');
      const modified = original.add(1, 'day');

      expect(original.day).toBe(15);
      expect(modified.day).toBe(16);
    });
  });
});
