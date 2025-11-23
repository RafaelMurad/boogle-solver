import { format, formatIntl, formatDate, formatTime, formatISO, formatRFC2822 } from '../src/format';
import { Tempus } from '../src/tempus';

describe('Format', () => {
  // Use a fixed date for consistent testing
  const tempus = new Tempus({ year: 2024, month: 1, day: 15, hour: 14, minute: 30, second: 45, millisecond: 123 });

  describe('format()', () => {
    it('should format year tokens', () => {
      expect(format(tempus, 'YYYY')).toBe('2024');
      expect(format(tempus, 'YY')).toBe('24');
    });

    it('should format month tokens', () => {
      expect(format(tempus, 'M')).toBe('1');
      expect(format(tempus, 'MM')).toBe('01');
      expect(format(tempus, 'MMM')).toBe('Jan');
      expect(format(tempus, 'MMMM')).toBe('January');
    });

    it('should format day tokens', () => {
      expect(format(tempus, 'D')).toBe('15');
      expect(format(tempus, 'DD')).toBe('15');
      expect(format(tempus, 'Do')).toBe('15th');
    });

    it('should format day of week tokens', () => {
      // January 15, 2024 is a Monday
      expect(format(tempus, 'd')).toBe('1');
      expect(format(tempus, 'dd')).toBe('Mo');
      expect(format(tempus, 'ddd')).toBe('Mon');
      expect(format(tempus, 'dddd')).toBe('Monday');
    });

    it('should format hour tokens', () => {
      expect(format(tempus, 'H')).toBe('14');
      expect(format(tempus, 'HH')).toBe('14');
      expect(format(tempus, 'h')).toBe('2');
      expect(format(tempus, 'hh')).toBe('02');
    });

    it('should format minute tokens', () => {
      expect(format(tempus, 'm')).toBe('30');
      expect(format(tempus, 'mm')).toBe('30');
    });

    it('should format second tokens', () => {
      expect(format(tempus, 's')).toBe('45');
      expect(format(tempus, 'ss')).toBe('45');
    });

    it('should format millisecond tokens', () => {
      expect(format(tempus, 'SSS')).toBe('123');
    });

    it('should format AM/PM tokens', () => {
      expect(format(tempus, 'A')).toBe('PM');
      expect(format(tempus, 'a')).toBe('pm');

      const morning = new Tempus({ year: 2024, month: 1, day: 15, hour: 9 });
      expect(format(morning, 'A')).toBe('AM');
      expect(format(morning, 'a')).toBe('am');
    });

    it('should format complex patterns', () => {
      expect(format(tempus, 'YYYY-MM-DD')).toBe('2024-01-15');
      expect(format(tempus, 'HH:mm:ss')).toBe('14:30:45');
      expect(format(tempus, 'MMMM D, YYYY')).toBe('January 15, 2024');
      expect(format(tempus, 'dddd, MMM D, YYYY h:mm A')).toBe('Monday, Jan 15, 2024 2:30 PM');
    });

    it('should handle escaped characters', () => {
      expect(format(tempus, '[Today is] YYYY-MM-DD')).toBe('Today is 2024-01-15');
      expect(format(tempus, 'YYYY-MM-DD[T]HH:mm:ss')).toBe('2024-01-15T14:30:45');
    });

    it('should format ordinals correctly', () => {
      expect(format(new Tempus({ year: 2024, month: 1, day: 1 }), 'Do')).toBe('1st');
      expect(format(new Tempus({ year: 2024, month: 1, day: 2 }), 'Do')).toBe('2nd');
      expect(format(new Tempus({ year: 2024, month: 1, day: 3 }), 'Do')).toBe('3rd');
      expect(format(new Tempus({ year: 2024, month: 1, day: 4 }), 'Do')).toBe('4th');
      expect(format(new Tempus({ year: 2024, month: 1, day: 11 }), 'Do')).toBe('11th');
      expect(format(new Tempus({ year: 2024, month: 1, day: 21 }), 'Do')).toBe('21st');
    });

    it('should format week number', () => {
      expect(format(tempus, 'W')).toBeDefined();
      expect(format(tempus, 'WW')).toBeDefined();
    });

    it('should format quarter', () => {
      expect(format(tempus, 'Q')).toBe('1');
      expect(format(new Tempus({ year: 2024, month: 6, day: 1 }), 'Q')).toBe('2');
    });
  });

  describe('formatIntl()', () => {
    it('should format using Intl.DateTimeFormat', () => {
      const result = formatIntl(tempus, { dateStyle: 'long', locale: 'en-US' });

      expect(result).toContain('January');
      expect(result).toContain('15');
      expect(result).toContain('2024');
    });

    it('should support different locales', () => {
      const resultDE = formatIntl(tempus, { dateStyle: 'long', locale: 'de-DE' });
      const resultFR = formatIntl(tempus, { dateStyle: 'long', locale: 'fr-FR' });

      expect(resultDE).toContain('Januar');
      expect(resultFR).toContain('janvier');
    });
  });

  describe('Convenience Functions', () => {
    it('formatDate() should format as ISO date', () => {
      expect(formatDate(tempus)).toBe('2024-01-15');
    });

    it('formatTime() should format as time', () => {
      expect(formatTime(tempus)).toBe('14:30:45');
    });

    it('formatISO() should format as ISO string', () => {
      const utcTempus = new Tempus('2024-01-15T10:30:00.000Z');
      expect(formatISO(utcTempus)).toBe('2024-01-15T10:30:00.000Z');
    });

    it('formatRFC2822() should format as RFC 2822', () => {
      const result = formatRFC2822(tempus);

      expect(result).toContain('Mon');
      expect(result).toContain('15');
      expect(result).toContain('Jan');
      expect(result).toContain('2024');
    });
  });

  describe('Edge Cases', () => {
    it('should handle midnight correctly', () => {
      const midnight = new Tempus({ year: 2024, month: 1, day: 15, hour: 0, minute: 0 });

      expect(format(midnight, 'h:mm A')).toBe('12:00 AM');
      expect(format(midnight, 'HH:mm')).toBe('00:00');
    });

    it('should handle noon correctly', () => {
      const noon = new Tempus({ year: 2024, month: 1, day: 15, hour: 12, minute: 0 });

      expect(format(noon, 'h:mm A')).toBe('12:00 PM');
      expect(format(noon, 'HH:mm')).toBe('12:00');
    });
  });
});
