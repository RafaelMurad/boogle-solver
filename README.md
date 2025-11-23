# tempus-time

A modern, immutable, tree-shakeable date/time library for JavaScript and TypeScript.

[![npm version](https://img.shields.io/npm/v/tempus-time.svg)](https://www.npmjs.com/package/tempus-time)
[![bundle size](https://img.shields.io/bundlephobia/minzip/tempus-time)](https://bundlephobia.com/package/tempus-time)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue.svg)](https://www.typescriptlang.org/)

## Why Tempus?

Tempus addresses the common pain points of existing date libraries:

| Feature | Moment.js | Day.js | date-fns | Luxon | **Tempus** |
|---------|-----------|--------|----------|-------|------------|
| Immutable | ❌ | ✅ | ✅ | ✅ | ✅ |
| Tree-shakeable | ❌ | ❌ | ✅ | ❌ | ✅ |
| Built-in Timezone | ❌ | ❌ | ❌ | ✅ | ✅ |
| TypeScript-first | ❌ | ❌ | ❌ | ✅ | ✅ |
| Zero Dependencies | ❌ | ✅ | ✅ | ❌ | ✅ |
| Chainable API | ✅ | ✅ | ❌ | ✅ | ✅ |
| Functional API | ❌ | ❌ | ✅ | ❌ | ✅ |
| Duration Support | ✅ | ✅ | ✅ | ✅ | ✅ |
| Actively Maintained | ❌ | ✅ | ✅ | ✅ | ✅ |

### Key Features

- **Immutable by design** - Inspired by the upcoming Temporal API
- **True tree-shaking** - Import only what you need, ESM-first
- **Zero dependencies** - Lightweight and fast
- **TypeScript-first** - Excellent type definitions out of the box
- **Both APIs** - Chainable (OOP) AND functional styles
- **Built-in timezone support** - No separate packages needed
- **Duration & relative time** - Human-readable time differences
- **1-indexed months** - No more month confusion (January = 1, not 0!)

## Installation

```bash
npm install tempus-time
```

## Quick Start

```typescript
import { Tempus } from 'tempus-time';

// Create instances
const now = Tempus.now();
const date = new Tempus('2024-01-15');
const fromComponents = new Tempus({ year: 2024, month: 1, day: 15 });

// Immutable operations - always returns new instance
const tomorrow = now.add(1, 'day');
const lastMonth = now.subtract(1, 'month');
const startOfWeek = now.startOf('week');

// Comparisons
if (date.isBefore(now)) {
  console.log('Date is in the past');
}

// Formatting
import { format } from 'tempus-time/format';
format(now, 'MMMM D, YYYY'); // 'January 15, 2024'
```

## Tree-Shakeable Imports

Import only what you need to minimize bundle size:

```typescript
// Core class only (~2KB)
import { Tempus } from 'tempus-time';

// Individual modules
import { format, formatIntl } from 'tempus-time/format';
import { parse, parseISO } from 'tempus-time/parse';
import { Duration } from 'tempus-time/duration';
import { relative, timeAgo } from 'tempus-time/relative';
import { convertTimezone, getTimezoneInfo } from 'tempus-time/timezone';
import { isLeapYear, range, getDaysInMonth } from 'tempus-time/utils';
```

## API Reference

### Tempus Class

#### Creating Instances

```typescript
// Current time
const now = Tempus.now();

// From various inputs
const date1 = new Tempus('2024-01-15');           // ISO string
const date2 = new Tempus(1705315800000);          // Timestamp
const date3 = new Tempus(new Date());             // Date object
const date4 = new Tempus({                        // Components
  year: 2024,
  month: 1,  // 1-indexed!
  day: 15,
  hour: 10,
  minute: 30
});

// Factory methods
const today = Tempus.today();                     // Start of today
const fromUnix = Tempus.fromUnix(1705315800);     // Unix timestamp (seconds)
const earliest = Tempus.min(date1, date2, date3); // Earliest date
const latest = Tempus.max(date1, date2, date3);   // Latest date
```

#### Properties

```typescript
const date = new Tempus('2024-03-15T14:30:45.123');

date.year;        // 2024
date.month;       // 3 (1-indexed!)
date.day;         // 15
date.hour;        // 14
date.minute;      // 30
date.second;      // 45
date.millisecond; // 123

date.dayOfWeek;   // 5 (Friday)
date.dayOfYear;   // 75
date.quarter;     // 1
date.week;        // ISO week number

date.isLeapYear;  // true
date.daysInMonth; // 31
date.daysInYear;  // 366

date.timestamp;   // Milliseconds since epoch
date.unix;        // Seconds since epoch
```

#### Manipulation (Immutable)

```typescript
const date = new Tempus('2024-01-15');

// Add/subtract time
date.add(1, 'day');       // 2024-01-16
date.add(2, 'week');      // 2024-01-29
date.subtract(1, 'month'); // 2023-12-15

// Supported units: year, month, week, day, hour, minute, second, millisecond
// Short aliases: y, M, w, d, h, m, s, ms

// Start/end of period
date.startOf('month');    // 2024-01-01 00:00:00.000
date.startOf('week');     // Start of week (Monday)
date.endOf('day');        // 2024-01-15 23:59:59.999
date.endOf('year');       // 2024-12-31 23:59:59.999

// Set specific component
date.set('day', 20);      // 2024-01-20
date.set('hour', 10);     // 2024-01-15 10:00:00
```

#### Comparison

```typescript
const date1 = new Tempus('2024-01-15');
const date2 = new Tempus('2024-01-20');

date1.isBefore(date2);             // true
date1.isAfter(date2);              // false
date1.equals(date2);               // false
date1.isSame(date2, 'month');      // true
date1.isBetween('2024-01-10', '2024-01-20'); // true

// Convenience methods
date1.isToday();
date1.isYesterday();
date1.isTomorrow();
date1.isPast();
date1.isFuture();
date1.isWeekend();
date1.isWeekday();
```

#### Difference

```typescript
const date1 = new Tempus('2024-01-15');
const date2 = new Tempus('2024-03-20');

date2.diff(date1);              // Difference in milliseconds
date2.diffIn(date1, 'day');     // 65
date2.diffIn(date1, 'month');   // 2
```

### Formatting

```typescript
import { format, formatIntl, FORMAT_PRESETS } from 'tempus-time/format';

const date = new Tempus('2024-01-15T14:30:00');

// Token-based formatting
format(date, 'YYYY-MM-DD');              // '2024-01-15'
format(date, 'MMMM D, YYYY');            // 'January 15, 2024'
format(date, 'dddd, MMM D, YYYY h:mm A'); // 'Monday, Jan 15, 2024 2:30 PM'

// Locale-aware formatting (uses Intl.DateTimeFormat)
formatIntl(date, { dateStyle: 'full', locale: 'en-US' });
// 'Monday, January 15, 2024'

formatIntl(date, { dateStyle: 'full', locale: 'de-DE' });
// 'Montag, 15. Januar 2024'

// Presets
format(date, FORMAT_PRESETS.DATE_LONG);  // 'January 15, 2024'
format(date, FORMAT_PRESETS.TIME_12H);   // '2:30 PM'
```

#### Format Tokens

| Token | Output | Description |
|-------|--------|-------------|
| YYYY | 2024 | 4-digit year |
| YY | 24 | 2-digit year |
| MMMM | January | Full month name |
| MMM | Jan | Short month name |
| MM | 01 | 2-digit month |
| M | 1 | Month number |
| DD | 01 | 2-digit day |
| D | 1 | Day number |
| Do | 1st | Day with ordinal |
| dddd | Monday | Full weekday |
| ddd | Mon | Short weekday |
| HH | 00-23 | 24-hour (2-digit) |
| H | 0-23 | 24-hour |
| hh | 01-12 | 12-hour (2-digit) |
| h | 1-12 | 12-hour |
| mm | 00-59 | Minutes (2-digit) |
| ss | 00-59 | Seconds (2-digit) |
| SSS | 000-999 | Milliseconds |
| A | AM/PM | Uppercase |
| a | am/pm | Lowercase |
| Z | +05:30 | Timezone offset |

### Parsing

```typescript
import { parse, parseISO, parseMultiple, isValid } from 'tempus-time/parse';

// Parse with format
parse('15/01/2024', 'DD/MM/YYYY');
parse('January 15, 2024', 'MMMM DD, YYYY');
parse('01/15/24 10:30 AM', 'MM/DD/YY hh:mm A');

// ISO parsing
parseISO('2024-01-15T10:30:00Z');

// Try multiple formats
parseMultiple('2024-01-15', ['MM/DD/YYYY', 'YYYY-MM-DD', 'DD.MM.YYYY']);

// Validation
isValid('2024-01-15');           // true
isValid('invalid');              // false
isValid('15/01/2024', 'DD/MM/YYYY'); // true
```

### Duration

```typescript
import { Duration, days, hours, minutes } from 'tempus-time/duration';

// Create duration
const duration = new Duration({ hours: 2, minutes: 30 });
const fromMs = Duration.fromMilliseconds(9000000);
const fromISO = Duration.fromISO('P1DT2H30M');
const fromHuman = Duration.fromHuman('2 hours 30 minutes');

// Between two dates
const diff = Duration.between('2024-01-15', '2024-01-20');

// Properties
duration.totalHours;       // 2.5
duration.totalMinutes;     // 150
duration.totalMilliseconds;

// Arithmetic (immutable)
duration.add({ hours: 1 });
duration.subtract({ minutes: 15 });
duration.multiply(2);
duration.divide(2);
duration.normalize();      // Convert overflow (90 min -> 1h 30m)

// Output
duration.toISO();          // 'PT2H30M'
duration.toHuman();        // '2 hours, 30 minutes'
duration.toHuman({ short: true }); // '2h 30m'

// Functional helpers
days(5);
hours(3);
minutes(30);
```

### Relative Time

```typescript
import { relative, timeAgo, calendar, timeDiff } from 'tempus-time/relative';

const pastDate = Tempus.now().subtract(2, 'hour');

// Relative to now
relative(pastDate);              // '2 hours ago'
timeAgo(pastDate);               // '2 hours ago'
timeUntil(futureDate);           // 'in 5 days'

// Calendar-style
calendar(Tempus.now());                      // 'Today at 10:30 AM'
calendar(Tempus.now().subtract(1, 'day'));   // 'Yesterday at 10:30 AM'
calendar(Tempus.now().add(1, 'day'));        // 'Tomorrow at 10:30 AM'
calendar(Tempus.now().subtract(3, 'day'));   // 'Last Monday at 10:30 AM'

// Time difference (without "ago"/"in")
timeDiff(date1, date2);                      // '5 days'
timeDiff(date1, date2, { maxUnits: 2 });     // '5 days, 3 hours'

// Locale support
relative(date, { locale: 'de' });            // 'vor 2 Stunden'
relative(date, { locale: 'fr' });            // 'il y a 2 heures'
```

### Timezone

```typescript
import {
  convertTimezone,
  getTimezoneInfo,
  formatInTimezone,
  nowInTimezone,
  COMMON_TIMEZONES
} from 'tempus-time/timezone';

// Get timezone info
getTimezoneInfo('America/New_York');
// { name: 'America/New_York', offset: -300, offsetString: '-05:00', abbreviation: 'EST', isDST: false }

// Convert between timezones
const nyTime = new Tempus('2024-01-15T10:00:00');
const laTime = convertTimezone(nyTime, 'America/New_York', 'America/Los_Angeles');

// Format in specific timezone
formatInTimezone(date, 'America/New_York');
formatInTimezone(date, 'Europe/London', { dateStyle: 'full' });

// Current time in timezone
nowInTimezone('Asia/Tokyo');

// Available timezones
console.log(COMMON_TIMEZONES);
```

### Utility Functions

```typescript
import {
  // Validation
  isLeapYear,
  getDaysInMonth,
  isDateExists,

  // Manipulation (functional)
  add,
  subtract,
  startOf,
  endOf,
  diff,

  // Comparison
  isBefore,
  isAfter,
  min,
  max,
  clamp,

  // Queries
  isToday,
  isWeekend,
  isWeekday,

  // Intervals
  interval,
  isWithinInterval,
  areIntervalsOverlapping,

  // Range generation
  range,
  eachDayOfMonth,
  eachDayOfWeek,
} from 'tempus-time/utils';

// Validation
isLeapYear(2024);              // true
getDaysInMonth(2024, 2);       // 29
isDateExists(2024, 2, 30);     // false

// Range generation
const days = range('2024-01-01', '2024-01-31', 'day');
const monthDays = eachDayOfMonth(2024, 1);

// Intervals
const int = interval('2024-01-10', '2024-01-20');
isWithinInterval('2024-01-15', int);  // true
```

## TypeScript Support

Tempus is written in TypeScript and provides excellent type definitions:

```typescript
import type {
  DateTimeComponents,
  TempusOptions,
  Unit,
  DurationComponents,
  FormatOptions,
  Interval,
} from 'tempus-time';

const components: DateTimeComponents = {
  year: 2024,
  month: 1,
  day: 15,
};

const options: TempusOptions = {
  timezone: 'America/New_York',
  locale: 'en-US',
};
```

## Browser & Node.js Support

- Node.js 16+
- All modern browsers (Chrome, Firefox, Safari, Edge)
- Full ESM and CommonJS support

## License

MIT
