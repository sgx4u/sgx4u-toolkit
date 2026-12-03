---
"@sgx4u/date-time": minor
---

Summary: First release of dates, durations, intervals, business time, and time zones.

Added: `createDateTime` binds a time zone, locale, week start, holiday list, and business hours, then returns the root functions with those defaults. A field on a call replaces the bound value. `createRecurrence`, `createCron`, `createNaturalLanguage`, and `createAstronomy` take the same config.

Added: `addDuration` and every other function that needs several values takes one flat object. A function that needs one value takes that value directly. Invalid dates and unparseable text return `undefined`. `isValidDate` and the other `is*` functions return `false` for invalid input.

Added: `indiaHolidays`, `unitedStatesHolidays`, and `unitedKingdomHolidays` return `{ date, name }` entries for one year. Business-day functions use a `holidays` list in that shape.

Fixed: `getNextRecurrenceOccurrence` returns the next occurrence without building every later candidate through the following 20 years.

Fixed: `listRecurrenceOccurrences` expands a weekly rule inside the week that starts on `weekStart`. A Sunday week start with an interval above 1 no longer uses Monday weeks. Years 0 through 99 stay in that century. `getNextRecurrenceOccurrence` and `getPreviousRecurrenceOccurrence` use the same expansion.

Fixed: `getObservedDate` throws a `RangeError` when `policy` is `"next-weekday"` and `workingDays` leaves no open weekday, instead of searching forever.

Fixed: `compareDurations` names `second` in the `RangeError` when that duration has months or years and `relativeTo` is missing.

Fixed: `getNextCronRuns` returns `undefined` when `endDate` is not a date. `getPreviousCronRuns` returns `undefined` when `startDate` is not a date. An unusable bound no longer drops the limit and returns every run.

Fixed: `addBusinessHours` rejects a calendar with no working day without scanning 3660 closed days.

Fixed: `addBusinessDays` rejects a calendar with no working day without scanning 3660 closed days.

Fixed: `getNextBusinessDay` rejects a calendar with no working day without scanning 3660 closed days.

Fixed: `getPreviousBusinessDay` rejects a calendar with no working day without scanning 3660 closed days.

Fixed: `getNextBusinessHoursStart` rejects a calendar with no working day without scanning 3660 closed days.

Fixed: `differenceInBusinessHours` rejects a calendar with no working day without scanning 3660 closed days.

Fixed: `listBusinessDaysInInterval` rejects an interval of more than 100000 business days without visiting each day.

Fixed: `startOfUnit`, `endOfUnit`, `roundToUnit`, and `isSameUnit` keep their boundaries right on a day with a clock change. Rounding to an hour, minute, or second after the change no longer shifts by the change. The end of a day, week, month, quarter, or year no longer lands late when the zone skips midnight. A day that begins at a repeated midnight starts at the first one, so every instant of it is in the same day.

Fixed: `getNextCronRuns` runs at midnight on the day after a day whose midnight the zone skips. A `now` with a fractional second no longer returns the run of that second, which is before `now`.

Fixed: `differenceInBusinessHours`, `addBusinessHours`, `getNextBusinessHoursStart`, `isWithinBusinessHours`, `getNextOpeningTime`, `getNextClosingTime`, and `isOpenAt` count a day that starts at 01:00 as 23 hours. A window that starts or ends inside a skipped hour starts or ends where the gap ends, and a window inside the gap is empty. `differenceInBusinessHours` and `getNextBusinessHoursStart` no longer throw a `TypeError` for such a window.

Breaking: `IsBetweenOptions` and the other option aliases are now exported as `<Name>ArgumentsType`.

```ts
import type {
    IsBetweenArgumentsType,
    GetNextWeekdayArgumentsType,
    GetNextAnniversaryArgumentsType,
    IsWeekendArgumentsType,
    GetWeekOfYearArgumentsType,
    GetSeasonArgumentsType,
    RemoveDuplicateDatesArgumentsType,
    RoundToUnitArgumentsType,
    SortDatesArgumentsType,
    ParseISODateTimeArgumentsType,
    FormatISODateTimeArgumentsType,
    FormatISODateTimeOptionsType,
} from "@sgx4u/date-time";
```

`IsBetweenOptions` is `IsBetweenArgumentsType`. `WeekdayStepOptions` is `GetNextWeekdayArgumentsType`. `NextAnniversaryOptions` is `GetNextAnniversaryArgumentsType`. `IsWeekendOptions` is `IsWeekendArgumentsType`. `WeekOfYearOptions` is `GetWeekOfYearArgumentsType`. `GetSeasonOptions` is `GetSeasonArgumentsType`. `RemoveDuplicateDatesOptions` is `RemoveDuplicateDatesArgumentsType`. `RoundToUnitOptions` is `RoundToUnitArgumentsType`. `SortDatesOptions` is `SortDatesArgumentsType`. `ParseISODateTimeOptions` is `ParseISODateTimeArgumentsType`. The name `FormatISODateTimeOptionsType` is the options without `date`. The previous export under that name was `FormatISODateTimeArgumentsType`.

Added: `AddDurationArgumentsType` and every other function argument type are exported from the same entry as the function. `HolidayRuleType`, `WeeklyScheduleType`, `TimeZoneTransitionType`, and `TimeRangeType` are exported from the root entry.

Fixed: `getMonthNames` uses `context`. `"standalone"` returns the month name used alone, and `"format"` returns the name used inside a date. An unknown `context` throws a `RangeError`.

Changed: `createRecurrence` names the `getPreviousRecurrenceOccurrence` parameter `getPreviousRecurrenceOccurrenceArguments`.

Breaking: `findClosestDateIndex` throws a `TypeError` when `candidates` is not an array, and a `RangeError` when `target` or a candidate is not a real date. It no longer returns `undefined` for those inputs. The return type is `number`. An empty list still returns `-1`.

```ts
findClosestDateIndex({
    target: "2024-01-01T00:00:00Z",
    candidates: ["2024-01-02T00:00:00Z"],
});
```

Validate `target` and every candidate before the call, or catch `RangeError` and `TypeError`. `findClosestDate` already used this contract, so the two helpers now agree.

Fixed: `fromJulianDate` rounds to the nearest millisecond so `fromJulianDate(toJulianDate(date))` returns the same instant. Floating-point conversion could previously drift by 1 ms, for example `1961-04-14T03:24:52.508Z` came back as `...52.509Z`.

Changed: `clampDate` now throws `clampDate: expected "start" to be at or before "end", but received a start after the end.` Other thrown errors in the package use the same shape, including element paths such as `locale[0]`, config paths such as `config.locale` on `createDateTime`, and an Invalid Date received as `Invalid Date` rather than `a Date`.

Fixed: `listRecurrenceOccurrences` expands `FREQ=YEARLY;BYYEARDAY` to the named days of the year, including negative values that count from 31 December. Day 100 of 2026 is 10 April, and a day that does not exist in that year is skipped. `getNextRecurrenceOccurrence` and `getPreviousRecurrenceOccurrence` use the same expansion. `byMonth` still limits the expanded days to those months.
