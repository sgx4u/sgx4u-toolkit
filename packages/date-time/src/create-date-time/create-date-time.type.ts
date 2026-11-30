import type { FormatDateArgumentsType } from "../format-date/format-date.type.js";
import type {
    DateTimeConfigType,
    RequiredConfigKeysType,
    WithConfigType,
} from "../types/date-time-config.type.js";
import { addBusinessDays as addBusinessDaysFunction } from "../add-business-days/add-business-days.js";
import { addBusinessHours as addBusinessHoursFunction } from "../add-business-hours/add-business-hours.js";
import { addDurations as addDurationsFunction } from "../add-durations/add-durations.js";
import { addToTimeOfDay as addToTimeOfDayFunction } from "../add-to-time-of-day/add-to-time-of-day.js";
import { addDuration as addDurationFunction } from "../add-duration/add-duration.js";
import { clampDate as clampDateFunction } from "../clamp-date/clamp-date.js";
import { differenceInBusinessDays as differenceInBusinessDaysFunction } from "../difference-in-business-days/difference-in-business-days.js";
import { differenceInBusinessHours as differenceInBusinessHoursFunction } from "../difference-in-business-hours/difference-in-business-hours.js";
import { changeTimeZoneKeepingWallTime as changeTimeZoneKeepingWallTimeFunction } from "../change-time-zone-keeping-wall-time/change-time-zone-keeping-wall-time.js";
import { compareDates as compareDatesFunction } from "../compare-dates/compare-dates.js";
import { compareDurations as compareDurationsFunction } from "../compare-durations/compare-durations.js";
import { compareTimesOfDay as compareTimesOfDayFunction } from "../compare-times-of-day/compare-times-of-day.js";
import { createDate as createDateFunction } from "../create-date/create-date.js";
import { createHolidayPredicate as createHolidayPredicateFunction } from "../create-holiday-predicate/create-holiday-predicate.js";
import { createInterval as createIntervalFunction } from "../create-interval/create-interval.js";
import { divideInterval as divideIntervalFunction } from "../divide-interval/divide-interval.js";
import { getIntervalDuration as getIntervalDurationFunction } from "../get-interval-duration/get-interval-duration.js";
import { getIntervalGaps as getIntervalGapsFunction } from "../get-interval-gaps/get-interval-gaps.js";
import { doIntervalsOverlap as doIntervalsOverlapFunction } from "../do-intervals-overlap/do-intervals-overlap.js";
import { getIntervalIntersection as getIntervalIntersectionFunction } from "../get-interval-intersection/get-interval-intersection.js";
import { isValidInterval as isValidIntervalFunction } from "../is-valid-interval/is-valid-interval.js";
import { isTimeOfDayInRange as isTimeOfDayInRangeFunction } from "../is-time-of-day-in-range/is-time-of-day-in-range.js";
import { isWithinInterval as isWithinIntervalFunction } from "../is-within-interval/is-within-interval.js";
import { listDatesInInterval as listDatesInIntervalFunction } from "../list-dates-in-interval/list-dates-in-interval.js";
import { matchesDatePattern as matchesDatePatternFunction } from "../matches-date-pattern/matches-date-pattern.js";
import { mergeIntervals as mergeIntervalsFunction } from "../merge-intervals/merge-intervals.js";
import { splitInterval as splitIntervalFunction } from "../split-interval/split-interval.js";
import { subtractIntervals as subtractIntervalsFunction } from "../subtract-intervals/subtract-intervals.js";
import { endOfUnit as endOfUnitFunction } from "../end-of-unit/end-of-unit.js";
import { findAvailableSlots as findAvailableSlotsFunction } from "../find-available-slots/find-available-slots.js";
import { findClosestDate as findClosestDateFunction } from "../find-closest-date/find-closest-date.js";
import { findClosestDateIndex as findClosestDateIndexFunction } from "../find-closest-date-index/find-closest-date-index.js";
import { getDateParts as getDatePartsFunction } from "../get-date-parts/get-date-parts.js";
import { getEasterSunday as getEasterSundayFunction } from "../get-easter-sunday/get-easter-sunday.js";
import { getHoliday as getHolidayFunction } from "../get-holiday/get-holiday.js";
import { getHolidaysInYear as getHolidaysInYearFunction } from "../get-holidays-in-year/get-holidays-in-year.js";
import { getObservedDate as getObservedDateFunction } from "../get-observed-date/get-observed-date.js";
import { getDaysInMonth as getDaysInMonthFunction } from "../get-days-in-month/get-days-in-month.js";
import { getDaysInYear as getDaysInYearFunction } from "../get-days-in-year/get-days-in-year.js";
import { getEarliestDate as getEarliestDateFunction } from "../get-earliest-date/get-earliest-date.js";
import { getLatestDate as getLatestDateFunction } from "../get-latest-date/get-latest-date.js";
import { getLocalTimeZone as getLocalTimeZoneFunction } from "../get-local-time-zone/get-local-time-zone.js";
import { getNextBusinessDay as getNextBusinessDayFunction } from "../get-next-business-day/get-next-business-day.js";
import { getNextBusinessHoursStart as getNextBusinessHoursStartFunction } from "../get-next-business-hours-start/get-next-business-hours-start.js";
import { getPreviousBusinessDay as getPreviousBusinessDayFunction } from "../get-previous-business-day/get-previous-business-day.js";
import { getNextClosingTime as getNextClosingTimeFunction } from "../get-next-closing-time/get-next-closing-time.js";
import { getNextOpeningTime as getNextOpeningTimeFunction } from "../get-next-opening-time/get-next-opening-time.js";
import { getNextTimeZoneTransition as getNextTimeZoneTransitionFunction } from "../get-next-time-zone-transition/get-next-time-zone-transition.js";
import { getPreviousTimeZoneTransition as getPreviousTimeZoneTransitionFunction } from "../get-previous-time-zone-transition/get-previous-time-zone-transition.js";
import { getTimeZoneTransitions as getTimeZoneTransitionsFunction } from "../get-time-zone-transitions/get-time-zone-transitions.js";
import { getWallTimeStatus as getWallTimeStatusFunction } from "../get-wall-time-status/get-wall-time-status.js";
import { getNextWeekday as getNextWeekdayFunction } from "../get-next-weekday/get-next-weekday.js";
import { getNthWeekdayOfMonth as getNthWeekdayOfMonthFunction } from "../get-nth-weekday-of-month/get-nth-weekday-of-month.js";
import { getPreviousWeekday as getPreviousWeekdayFunction } from "../get-previous-weekday/get-previous-weekday.js";
import { getTimeZoneDifference as getTimeZoneDifferenceFunction } from "../get-time-zone-difference/get-time-zone-difference.js";
import { getUTCOffset as getUTCOffsetFunction } from "../get-utc-offset/get-utc-offset.js";
import { isAfter as isAfterFunction } from "../is-after/is-after.js";
import { isBusinessDay as isBusinessDayFunction } from "../is-business-day/is-business-day.js";
import { isWithinBusinessHours as isWithinBusinessHoursFunction } from "../is-within-business-hours/is-within-business-hours.js";
import { listBusinessDaysInInterval as listBusinessDaysInIntervalFunction } from "../list-business-days-in-interval/list-business-days-in-interval.js";
import { isBefore as isBeforeFunction } from "../is-before/is-before.js";
import { isBetween as isBetweenFunction } from "../is-between/is-between.js";
import { isDate as isDateFunction } from "../is-date/is-date.js";
import { isDaylightSavingTime as isDaylightSavingTimeFunction } from "../is-daylight-saving-time/is-daylight-saving-time.js";
import { isLeapYear as isLeapYearFunction } from "../is-leap-year/is-leap-year.js";
import { isOpenAt as isOpenAtFunction } from "../is-open-at/is-open-at.js";
import { isSameInstant as isSameInstantFunction } from "../is-same-instant/is-same-instant.js";
import { isSameUnit as isSameUnitFunction } from "../is-same-unit/is-same-unit.js";
import { isValidDate as isValidDateFunction } from "../is-valid-date/is-valid-date.js";
import { isValidTimeZone as isValidTimeZoneFunction } from "../is-valid-time-zone/is-valid-time-zone.js";
import { removeDuplicateDates as removeDuplicateDatesFunction } from "../remove-duplicate-dates/remove-duplicate-dates.js";
import { roundDuration as roundDurationFunction } from "../round-duration/round-duration.js";
import { roundToUnit as roundToUnitFunction } from "../round-to-unit/round-to-unit.js";
import { setDateParts as setDatePartsFunction } from "../set-date-parts/set-date-parts.js";
import { sortDates as sortDatesFunction } from "../sort-dates/sort-dates.js";
import { startOfUnit as startOfUnitFunction } from "../start-of-unit/start-of-unit.js";
import { subtractDuration as subtractDurationFunction } from "../subtract-duration/subtract-duration.js";
import { toDate as toDateFunction } from "../to-date/to-date.js";
import { differenceInUnit as differenceInUnitFunction } from "../difference-in-unit/difference-in-unit.js";
import { durationToMilliseconds as durationToMillisecondsFunction } from "../duration-to-milliseconds/duration-to-milliseconds.js";
import { differenceInCalendarUnit as differenceInCalendarUnitFunction } from "../difference-in-calendar-unit/difference-in-calendar-unit.js";
import { differenceAsDuration as differenceAsDurationFunction } from "../difference-as-duration/difference-as-duration.js";
import { getAge as getAgeFunction } from "../get-age/get-age.js";
import { getAgeAsDuration as getAgeAsDurationFunction } from "../get-age-as-duration/get-age-as-duration.js";
import { getNextAnniversary as getNextAnniversaryFunction } from "../get-next-anniversary/get-next-anniversary.js";
import { getCountdownParts as getCountdownPartsFunction } from "../get-countdown-parts/get-countdown-parts.js";
import { isToday as isTodayFunction } from "../is-today/is-today.js";
import { isTomorrow as isTomorrowFunction } from "../is-tomorrow/is-tomorrow.js";
import { isYesterday as isYesterdayFunction } from "../is-yesterday/is-yesterday.js";
import { isPast as isPastFunction } from "../is-past/is-past.js";
import { isFuture as isFutureFunction } from "../is-future/is-future.js";
import { isWeekend as isWeekendFunction } from "../is-weekend/is-weekend.js";
import { isWithinNext as isWithinNextFunction } from "../is-within-next/is-within-next.js";
import { isWithinLast as isWithinLastFunction } from "../is-within-last/is-within-last.js";
import { getMillisecondsUntilNextUnit as getMillisecondsUntilNextUnitFunction } from "../get-milliseconds-until-next-unit/get-milliseconds-until-next-unit.js";
import { getDayOfYear as getDayOfYearFunction } from "../get-day-of-year/get-day-of-year.js";
import { getISOWeek as getISOWeekFunction } from "../get-iso-week/get-iso-week.js";
import { getISOWeekYear as getISOWeekYearFunction } from "../get-iso-week-year/get-iso-week-year.js";
import { getISOWeeksInYear as getISOWeeksInYearFunction } from "../get-iso-weeks-in-year/get-iso-weeks-in-year.js";
import { getWeekOfYear as getWeekOfYearFunction } from "../get-week-of-year/get-week-of-year.js";
import { getWeekOfMonth as getWeekOfMonthFunction } from "../get-week-of-month/get-week-of-month.js";
import { getWeekdayNames as getWeekdayNamesFunction } from "../get-weekday-names/get-weekday-names.js";
import { getQuarter as getQuarterFunction } from "../get-quarter/get-quarter.js";
import { getSeason as getSeasonFunction } from "../get-season/get-season.js";
import { getTimeOfDay as getTimeOfDayFunction } from "../get-time-of-day/get-time-of-day.js";
import { listTimeZones as listTimeZonesFunction } from "../list-time-zones/list-time-zones.js";
import { millisecondsToDuration as millisecondsToDurationFunction } from "../milliseconds-to-duration/milliseconds-to-duration.js";
import { negateDuration as negateDurationFunction } from "../negate-duration/negate-duration.js";
import { normalizeDuration as normalizeDurationFunction } from "../normalize-duration/normalize-duration.js";
import { parseLocaleDate as parseLocaleDateFunction } from "../parse-locale-date/parse-locale-date.js";
import { parseTimeOfDay as parseTimeOfDayFunction } from "../parse-time-of-day/parse-time-of-day.js";
import { parseUTCOffset as parseUTCOffsetFunction } from "../parse-utc-offset/parse-utc-offset.js";
import { getFiscalYear as getFiscalYearFunction } from "../get-fiscal-year/get-fiscal-year.js";
import { getFiscalQuarter as getFiscalQuarterFunction } from "../get-fiscal-quarter/get-fiscal-quarter.js";
import { getFiscalYearInterval as getFiscalYearIntervalFunction } from "../get-fiscal-year-interval/get-fiscal-year-interval.js";
import { getLocaleDatePattern as getLocaleDatePatternFunction } from "../get-locale-date-pattern/get-locale-date-pattern.js";
import { getLocaleHourCycle as getLocaleHourCycleFunction } from "../get-locale-hour-cycle/get-locale-hour-cycle.js";
import { getLocaleWeekInfo as getLocaleWeekInfoFunction } from "../get-locale-week-info/get-locale-week-info.js";
import { getMonthNames as getMonthNamesFunction } from "../get-month-names/get-month-names.js";
import { createMonthCalendarGrid as createMonthCalendarGridFunction } from "../create-month-calendar-grid/create-month-calendar-grid.js";
import { formatISODate as formatISODateFunction } from "../format-iso-date/format-iso-date.js";
import { formatISODateTime as formatISODateTimeFunction } from "../format-iso-date-time/format-iso-date-time.js";
import { fromJulianDate as fromJulianDateFunction } from "../from-julian-date/from-julian-date.js";
import { fromUnixSeconds as fromUnixSecondsFunction } from "../from-unix-seconds/from-unix-seconds.js";
import { parseDateWithPattern as parseDateWithPatternFunction } from "../parse-date-with-pattern/parse-date-with-pattern.js";
import { parseISODate as parseISODateFunction } from "../parse-iso-date/parse-iso-date.js";
import { parseISODateTime as parseISODateTimeFunction } from "../parse-iso-date-time/parse-iso-date-time.js";
import { reviveISODateTimes as reviveISODateTimesFunction } from "../revive-iso-date-times/revive-iso-date-times.js";
import { toJulianDate as toJulianDateFunction } from "../to-julian-date/to-julian-date.js";
import { toTemporalInstant as toTemporalInstantFunction } from "../to-temporal-instant/to-temporal-instant.js";
import { toUnixSeconds as toUnixSecondsFunction } from "../to-unix-seconds/to-unix-seconds.js";
import { formatDate as formatDateFunction } from "../format-date/format-date.js";
import { formatDateRange as formatDateRangeFunction } from "../format-date-range/format-date-range.js";
import { formatTimeOfDay as formatTimeOfDayFunction } from "../format-time-of-day/format-time-of-day.js";
import { formatTimeZoneName as formatTimeZoneNameFunction } from "../format-time-zone-name/format-time-zone-name.js";
import { formatDateWithStyle as formatDateWithStyleFunction } from "../format-date-with-style/format-date-with-style.js";
import { formatUTCOffset as formatUTCOffsetFunction } from "../format-utc-offset/format-utc-offset.js";
import { formatRelativeCalendarDay as formatRelativeCalendarDayFunction } from "../format-relative-calendar-day/format-relative-calendar-day.js";
import { formatRelativeTime as formatRelativeTimeFunction } from "../format-relative-time/format-relative-time.js";
import { getRelativeTimeParts as getRelativeTimePartsFunction } from "../get-relative-time-parts/get-relative-time-parts.js";
import { formatDuration as formatDurationFunction } from "../format-duration/format-duration.js";
import { formatDurationAsClock as formatDurationAsClockFunction } from "../format-duration-as-clock/format-duration-as-clock.js";
import { formatDurationCompact as formatDurationCompactFunction } from "../format-duration-compact/format-duration-compact.js";
import { formatISODuration as formatISODurationFunction } from "../format-iso-duration/format-iso-duration.js";
import { isValidDuration as isValidDurationFunction } from "../is-valid-duration/is-valid-duration.js";
import { parseDurationText as parseDurationTextFunction } from "../parse-duration-text/parse-duration-text.js";
import { parseISODuration as parseISODurationFunction } from "../parse-iso-duration/parse-iso-duration.js";
import { formatHTTPDate as formatHTTPDateFunction } from "../format-http-date/format-http-date.js";
import { parseHTTPDate as parseHTTPDateFunction } from "../parse-http-date/parse-http-date.js";
import { toExcelSerialDate as toExcelSerialDateFunction } from "../to-excel-serial-date/to-excel-serial-date.js";
import { fromExcelSerialDate as fromExcelSerialDateFunction } from "../from-excel-serial-date/from-excel-serial-date.js";
import { fromTemporal as fromTemporalFunction } from "../from-temporal/from-temporal.js";
import { formatRFC2822Date as formatRFC2822DateFunction } from "../format-rfc2822-date/format-rfc2822-date.js";
import { parseRFC2822Date as parseRFC2822DateFunction } from "../parse-rfc2822-date/parse-rfc2822-date.js";
import type { AddBusinessDaysArgumentsType } from "../add-business-days/add-business-days.type.js";
import type { AddBusinessHoursArgumentsType } from "../add-business-hours/add-business-hours.type.js";
import type { AddDurationsArgumentsType } from "../add-durations/add-durations.type.js";
import type { AddToTimeOfDayArgumentsType } from "../add-to-time-of-day/add-to-time-of-day.type.js";
import type { AddDurationArgumentsType } from "../add-duration/add-duration.type.js";
import type { ClampDateArgumentsType } from "../clamp-date/clamp-date.type.js";
import type { DifferenceInBusinessDaysArgumentsType } from "../difference-in-business-days/difference-in-business-days.type.js";
import type { DifferenceInBusinessHoursArgumentsType } from "../difference-in-business-hours/difference-in-business-hours.type.js";
import type { ChangeTimeZoneKeepingWallTimeArgumentsType } from "../change-time-zone-keeping-wall-time/change-time-zone-keeping-wall-time.type.js";
import type { CompareDatesArgumentsType } from "../compare-dates/compare-dates.type.js";
import type { CompareDurationsArgumentsType } from "../compare-durations/compare-durations.type.js";
import type { CompareTimesOfDayArgumentsType } from "../compare-times-of-day/compare-times-of-day.type.js";
import type { CreateDateArgumentsType } from "../create-date/create-date.type.js";
import type { CreateHolidayPredicateArgumentsType } from "../create-holiday-predicate/create-holiday-predicate.type.js";
import type { CreateIntervalArgumentsType } from "../create-interval/create-interval.type.js";
import type { DivideIntervalArgumentsType } from "../divide-interval/divide-interval.type.js";
import type { GetIntervalDurationArgumentsType } from "../get-interval-duration/get-interval-duration.type.js";
import type { GetIntervalGapsArgumentsType } from "../get-interval-gaps/get-interval-gaps.type.js";
import type { DoIntervalsOverlapArgumentsType } from "../do-intervals-overlap/do-intervals-overlap.type.js";
import type { GetIntervalIntersectionArgumentsType } from "../get-interval-intersection/get-interval-intersection.type.js";
import type { IsTimeOfDayInRangeArgumentsType } from "../is-time-of-day-in-range/is-time-of-day-in-range.type.js";
import type { IsWithinIntervalArgumentsType } from "../is-within-interval/is-within-interval.type.js";
import type { ListDatesInIntervalArgumentsType } from "../list-dates-in-interval/list-dates-in-interval.type.js";
import type { MatchesDatePatternArgumentsType } from "../matches-date-pattern/matches-date-pattern.type.js";
import type { MergeIntervalsArgumentsType } from "../merge-intervals/merge-intervals.type.js";
import type { SplitIntervalArgumentsType } from "../split-interval/split-interval.type.js";
import type { SubtractIntervalsArgumentsType } from "../subtract-intervals/subtract-intervals.type.js";
import type { EndOfUnitArgumentsType } from "../end-of-unit/end-of-unit.type.js";
import type { FindAvailableSlotsArgumentsType } from "../find-available-slots/find-available-slots.type.js";
import type { FindClosestDateArgumentsType } from "../find-closest-date/find-closest-date.type.js";
import type { FindClosestDateIndexArgumentsType } from "../find-closest-date-index/find-closest-date-index.type.js";
import type { GetDatePartsArgumentsType } from "../get-date-parts/get-date-parts.type.js";
import type { GetEasterSundayArgumentsType } from "../get-easter-sunday/get-easter-sunday.type.js";
import type { GetHolidayArgumentsType } from "../get-holiday/get-holiday.type.js";
import type { GetHolidaysInYearArgumentsType } from "../get-holidays-in-year/get-holidays-in-year.type.js";
import type { GetObservedDateArgumentsType } from "../get-observed-date/get-observed-date.type.js";
import type { GetDaysInMonthArgumentsType } from "../get-days-in-month/get-days-in-month.type.js";
import type { GetEarliestDateArgumentsType } from "../get-earliest-date/get-earliest-date.type.js";
import type { GetLatestDateArgumentsType } from "../get-latest-date/get-latest-date.type.js";
import type { GetNextBusinessDayArgumentsType } from "../get-next-business-day/get-next-business-day.type.js";
import type { GetNextBusinessHoursStartArgumentsType } from "../get-next-business-hours-start/get-next-business-hours-start.type.js";
import type { GetPreviousBusinessDayArgumentsType } from "../get-previous-business-day/get-previous-business-day.type.js";
import type { GetNextClosingTimeArgumentsType } from "../get-next-closing-time/get-next-closing-time.type.js";
import type { GetNextOpeningTimeArgumentsType } from "../get-next-opening-time/get-next-opening-time.type.js";
import type { GetNextTimeZoneTransitionArgumentsType } from "../get-next-time-zone-transition/get-next-time-zone-transition.type.js";
import type { GetPreviousTimeZoneTransitionArgumentsType } from "../get-previous-time-zone-transition/get-previous-time-zone-transition.type.js";
import type { GetTimeZoneTransitionsArgumentsType } from "../get-time-zone-transitions/get-time-zone-transitions.type.js";
import type { GetWallTimeStatusArgumentsType } from "../get-wall-time-status/get-wall-time-status.type.js";
import type { GetNthWeekdayOfMonthArgumentsType } from "../get-nth-weekday-of-month/get-nth-weekday-of-month.type.js";
import type { GetTimeZoneDifferenceArgumentsType } from "../get-time-zone-difference/get-time-zone-difference.type.js";
import type { GetUTCOffsetArgumentsType } from "../get-utc-offset/get-utc-offset.type.js";
import type { IsAfterArgumentsType } from "../is-after/is-after.type.js";
import type { IsBusinessDayArgumentsType } from "../is-business-day/is-business-day.type.js";
import type { IsWithinBusinessHoursArgumentsType } from "../is-within-business-hours/is-within-business-hours.type.js";
import type { ListBusinessDaysInIntervalArgumentsType } from "../list-business-days-in-interval/list-business-days-in-interval.type.js";
import type { IsBeforeArgumentsType } from "../is-before/is-before.type.js";
import type { IsBetweenArgumentsType } from "../is-between/is-between.type.js";
import type { IsDaylightSavingTimeArgumentsType } from "../is-daylight-saving-time/is-daylight-saving-time.type.js";
import type {
    HolidayCheckType,
    IsHolidayArgumentsType,
} from "../is-holiday/is-holiday.type.js";
import type { DateInputType } from "../types/date-input.type.js";
import type { IsOpenAtArgumentsType } from "../is-open-at/is-open-at.type.js";
import type { IsSameInstantArgumentsType } from "../is-same-instant/is-same-instant.type.js";
import type { IsSameUnitArgumentsType } from "../is-same-unit/is-same-unit.type.js";
import type { RemoveDuplicateDatesArgumentsType } from "../remove-duplicate-dates/remove-duplicate-dates.type.js";
import type { RoundDurationArgumentsType } from "../round-duration/round-duration.type.js";
import type { RoundToUnitArgumentsType } from "../round-to-unit/round-to-unit.type.js";
import type { SetDatePartsArgumentsType } from "../set-date-parts/set-date-parts.type.js";
import type { SortDatesArgumentsType } from "../sort-dates/sort-dates.type.js";
import type { StartOfUnitArgumentsType } from "../start-of-unit/start-of-unit.type.js";
import type { SubtractDurationArgumentsType } from "../subtract-duration/subtract-duration.type.js";
import type { ToDateArgumentsType } from "../to-date/to-date.type.js";
import type { DifferenceInUnitArgumentsType } from "../difference-in-unit/difference-in-unit.type.js";
import type { DurationToMillisecondsArgumentsType } from "../duration-to-milliseconds/duration-to-milliseconds.type.js";
import type { DifferenceInCalendarUnitArgumentsType } from "../difference-in-calendar-unit/difference-in-calendar-unit.type.js";
import type { DifferenceAsDurationArgumentsType } from "../difference-as-duration/difference-as-duration.type.js";
import type { GetAgeArgumentsType } from "../get-age/get-age.type.js";
import type { GetNextAnniversaryArgumentsType } from "../get-next-anniversary/get-next-anniversary.type.js";
import type { GetCountdownPartsArgumentsType } from "../get-countdown-parts/get-countdown-parts.type.js";
import type { IsTodayArgumentsType } from "../is-today/is-today.type.js";
import type { IsTomorrowArgumentsType } from "../is-tomorrow/is-tomorrow.type.js";
import type { IsYesterdayArgumentsType } from "../is-yesterday/is-yesterday.type.js";
import type { IsPastArgumentsType } from "../is-past/is-past.type.js";
import type { IsFutureArgumentsType } from "../is-future/is-future.type.js";
import type { IsWeekendArgumentsType } from "../is-weekend/is-weekend.type.js";
import type { IsWithinNextArgumentsType } from "../is-within-next/is-within-next.type.js";
import type { IsWithinLastArgumentsType } from "../is-within-last/is-within-last.type.js";
import type { GetMillisecondsUntilNextUnitArgumentsType } from "../get-milliseconds-until-next-unit/get-milliseconds-until-next-unit.type.js";
import type { GetDayOfYearArgumentsType } from "../get-day-of-year/get-day-of-year.type.js";
import type { GetISOWeekArgumentsType } from "../get-iso-week/get-iso-week.type.js";
import type { GetISOWeekYearArgumentsType } from "../get-iso-week-year/get-iso-week-year.type.js";
import type { GetWeekOfYearArgumentsType } from "../get-week-of-year/get-week-of-year.type.js";
import type { GetWeekOfMonthArgumentsType } from "../get-week-of-month/get-week-of-month.type.js";
import type { GetQuarterArgumentsType } from "../get-quarter/get-quarter.type.js";
import type { GetSeasonArgumentsType } from "../get-season/get-season.type.js";
import type { GetTimeOfDayArgumentsType } from "../get-time-of-day/get-time-of-day.type.js";
import type { MillisecondsToDurationArgumentsType } from "../milliseconds-to-duration/milliseconds-to-duration.type.js";
import type { NormalizeDurationArgumentsType } from "../normalize-duration/normalize-duration.type.js";
import type { ParseLocaleDateArgumentsType } from "../parse-locale-date/parse-locale-date.type.js";
import type { GetLocaleDatePatternArgumentsType } from "../get-locale-date-pattern/get-locale-date-pattern.type.js";
import type { CreateMonthCalendarGridArgumentsType } from "../create-month-calendar-grid/create-month-calendar-grid.type.js";
import type { FormatISODateArgumentsType } from "../format-iso-date/format-iso-date.type.js";
import type { FormatISODateTimeArgumentsType } from "../format-iso-date-time/format-iso-date-time.type.js";
import type { ParseDateWithPatternArgumentsType } from "../parse-date-with-pattern/parse-date-with-pattern.type.js";
import type { ParseISODateArgumentsType } from "../parse-iso-date/parse-iso-date.type.js";
import type { ParseISODateTimeArgumentsType } from "../parse-iso-date-time/parse-iso-date-time.type.js";
import type { FormatDateRangeArgumentsType } from "../format-date-range/format-date-range.type.js";
import type { FormatTimeOfDayArgumentsType } from "../format-time-of-day/format-time-of-day.type.js";
import type { FormatTimeZoneNameArgumentsType } from "../format-time-zone-name/format-time-zone-name.type.js";
import type { FormatDateWithStyleArgumentsType } from "../format-date-with-style/format-date-with-style.type.js";
import type { FormatUTCOffsetArgumentsType } from "../format-utc-offset/format-utc-offset.type.js";
import type { FormatRelativeCalendarDayArgumentsType } from "../format-relative-calendar-day/format-relative-calendar-day.type.js";
import type { FormatRelativeTimeArgumentsType } from "../format-relative-time/format-relative-time.type.js";
import type { GetRelativeTimePartsArgumentsType } from "../get-relative-time-parts/get-relative-time-parts.type.js";
import type { FormatDurationArgumentsType } from "../format-duration/format-duration.type.js";
import type { FormatDurationAsClockArgumentsType } from "../format-duration-as-clock/format-duration-as-clock.type.js";
import type { FormatDurationCompactArgumentsType } from "../format-duration-compact/format-duration-compact.type.js";
import type { ToExcelSerialDateArgumentsType } from "../to-excel-serial-date/to-excel-serial-date.type.js";
import type { FromExcelSerialDateArgumentsType } from "../from-excel-serial-date/from-excel-serial-date.type.js";
import type { FormatRFC2822DateArgumentsType } from "../format-rfc2822-date/format-rfc2822-date.type.js";

/**
 * `formatDate` arguments. `pattern` is optional when the config sets one.
 */
export type FormatDateCallType<Config extends DateTimeConfigType> =
    "formatPattern" extends RequiredConfigKeysType<Config>
        ? Omit<WithConfigType<FormatDateArgumentsType, Config>, "pattern"> & {
              pattern?: string;
          }
        : WithConfigType<FormatDateArgumentsType, Config>;

/** The root functions with one config's defaults already applied. */
export type DateTimeInstanceType<Config extends DateTimeConfigType> = {
    addBusinessDays(
        addBusinessDaysArguments: WithConfigType<
            AddBusinessDaysArgumentsType,
            Config
        >,
    ): ReturnType<typeof addBusinessDaysFunction>;

    addBusinessHours(
        addBusinessHoursArguments: WithConfigType<
            AddBusinessHoursArgumentsType,
            Config
        >,
    ): ReturnType<typeof addBusinessHoursFunction>;

    addDurations(
        addDurationsArguments: WithConfigType<
            AddDurationsArgumentsType,
            Config
        >,
    ): ReturnType<typeof addDurationsFunction>;

    addToTimeOfDay(
        addToTimeOfDayArguments: WithConfigType<
            AddToTimeOfDayArgumentsType,
            Config
        >,
    ): ReturnType<typeof addToTimeOfDayFunction>;

    addDuration(
        addDurationArguments: WithConfigType<AddDurationArgumentsType, Config>,
    ): ReturnType<typeof addDurationFunction>;

    clampDate(
        clampDateArguments: WithConfigType<ClampDateArgumentsType, Config>,
    ): ReturnType<typeof clampDateFunction>;

    differenceInBusinessDays(
        differenceInBusinessDaysArguments: WithConfigType<
            DifferenceInBusinessDaysArgumentsType,
            Config
        >,
    ): ReturnType<typeof differenceInBusinessDaysFunction>;

    differenceInBusinessHours(
        differenceInBusinessHoursArguments: WithConfigType<
            DifferenceInBusinessHoursArgumentsType,
            Config
        >,
    ): ReturnType<typeof differenceInBusinessHoursFunction>;

    changeTimeZoneKeepingWallTime(
        changeTimeZoneKeepingWallTimeArguments: WithConfigType<
            ChangeTimeZoneKeepingWallTimeArgumentsType,
            Config
        >,
    ): ReturnType<typeof changeTimeZoneKeepingWallTimeFunction>;

    compareDates(
        compareDatesArguments: WithConfigType<
            CompareDatesArgumentsType,
            Config
        >,
    ): ReturnType<typeof compareDatesFunction>;

    compareDurations(
        compareDurationsArguments: WithConfigType<
            CompareDurationsArgumentsType,
            Config
        >,
    ): ReturnType<typeof compareDurationsFunction>;

    compareTimesOfDay(
        compareTimesOfDayArguments: WithConfigType<
            CompareTimesOfDayArgumentsType,
            Config
        >,
    ): ReturnType<typeof compareTimesOfDayFunction>;

    createDate(
        createDateArguments: WithConfigType<CreateDateArgumentsType, Config>,
    ): ReturnType<typeof createDateFunction>;

    createHolidayPredicate(
        createHolidayPredicateArguments: WithConfigType<
            CreateHolidayPredicateArgumentsType,
            Config
        >,
    ): ReturnType<typeof createHolidayPredicateFunction>;

    createInterval(
        createIntervalArguments: WithConfigType<
            CreateIntervalArgumentsType,
            Config
        >,
    ): ReturnType<typeof createIntervalFunction>;

    divideInterval(
        divideIntervalArguments: WithConfigType<
            DivideIntervalArgumentsType,
            Config
        >,
    ): ReturnType<typeof divideIntervalFunction>;

    getIntervalDuration(
        getIntervalDurationArguments: WithConfigType<
            GetIntervalDurationArgumentsType,
            Config
        >,
    ): ReturnType<typeof getIntervalDurationFunction>;

    getIntervalGaps(
        getIntervalGapsArguments: WithConfigType<
            GetIntervalGapsArgumentsType,
            Config
        >,
    ): ReturnType<typeof getIntervalGapsFunction>;

    doIntervalsOverlap(
        doIntervalsOverlapArguments: WithConfigType<
            DoIntervalsOverlapArgumentsType,
            Config
        >,
    ): ReturnType<typeof doIntervalsOverlapFunction>;

    getIntervalIntersection(
        getIntervalIntersectionArguments: WithConfigType<
            GetIntervalIntersectionArgumentsType,
            Config
        >,
    ): ReturnType<typeof getIntervalIntersectionFunction>;

    isValidInterval: typeof isValidIntervalFunction;

    isTimeOfDayInRange(
        isTimeOfDayInRangeArguments: WithConfigType<
            IsTimeOfDayInRangeArgumentsType,
            Config
        >,
    ): ReturnType<typeof isTimeOfDayInRangeFunction>;

    isWithinInterval(
        isWithinIntervalArguments: WithConfigType<
            IsWithinIntervalArgumentsType,
            Config
        >,
    ): ReturnType<typeof isWithinIntervalFunction>;

    listDatesInInterval(
        listDatesInIntervalArguments: WithConfigType<
            ListDatesInIntervalArgumentsType,
            Config
        >,
    ): ReturnType<typeof listDatesInIntervalFunction>;

    matchesDatePattern(
        matchesDatePatternArguments: WithConfigType<
            MatchesDatePatternArgumentsType,
            Config
        >,
    ): ReturnType<typeof matchesDatePatternFunction>;

    mergeIntervals(
        mergeIntervalsArguments: WithConfigType<
            MergeIntervalsArgumentsType,
            Config
        >,
    ): ReturnType<typeof mergeIntervalsFunction>;

    splitInterval(
        splitIntervalArguments: WithConfigType<
            SplitIntervalArgumentsType,
            Config
        >,
    ): ReturnType<typeof splitIntervalFunction>;

    subtractIntervals(
        subtractIntervalsArguments: WithConfigType<
            SubtractIntervalsArgumentsType,
            Config
        >,
    ): ReturnType<typeof subtractIntervalsFunction>;

    endOfUnit(
        endOfUnitArguments: WithConfigType<EndOfUnitArgumentsType, Config>,
    ): ReturnType<typeof endOfUnitFunction>;

    findAvailableSlots(
        findAvailableSlotsArguments: WithConfigType<
            FindAvailableSlotsArgumentsType,
            Config
        >,
    ): ReturnType<typeof findAvailableSlotsFunction>;

    findClosestDate(
        findClosestDateArguments: WithConfigType<
            FindClosestDateArgumentsType,
            Config
        >,
    ): ReturnType<typeof findClosestDateFunction>;

    findClosestDateIndex(
        findClosestDateIndexArguments: WithConfigType<
            FindClosestDateIndexArgumentsType,
            Config
        >,
    ): ReturnType<typeof findClosestDateIndexFunction>;

    getDateParts(
        getDatePartsArguments: WithConfigType<
            GetDatePartsArgumentsType,
            Config
        >,
    ): ReturnType<typeof getDatePartsFunction>;

    getEasterSunday(
        getEasterSundayArguments: WithConfigType<
            GetEasterSundayArgumentsType,
            Config
        >,
    ): ReturnType<typeof getEasterSundayFunction>;

    getHoliday(
        getHolidayArguments: WithConfigType<GetHolidayArgumentsType, Config>,
    ): ReturnType<typeof getHolidayFunction>;

    getHolidaysInYear(
        getHolidaysInYearArguments: WithConfigType<
            GetHolidaysInYearArgumentsType,
            Config
        >,
    ): ReturnType<typeof getHolidaysInYearFunction>;

    getObservedDate(
        getObservedDateArguments: WithConfigType<
            GetObservedDateArgumentsType,
            Config
        >,
    ): ReturnType<typeof getObservedDateFunction>;

    getDaysInMonth(
        getDaysInMonthArguments: WithConfigType<
            GetDaysInMonthArgumentsType,
            Config
        >,
    ): ReturnType<typeof getDaysInMonthFunction>;

    getDaysInYear: typeof getDaysInYearFunction;

    getEarliestDate(
        getEarliestDateArguments: WithConfigType<
            GetEarliestDateArgumentsType,
            Config
        >,
    ): ReturnType<typeof getEarliestDateFunction>;

    getLatestDate(
        getLatestDateArguments: WithConfigType<
            GetLatestDateArgumentsType,
            Config
        >,
    ): ReturnType<typeof getLatestDateFunction>;

    getLocalTimeZone: typeof getLocalTimeZoneFunction;

    getNextBusinessDay(
        getNextBusinessDayArguments: WithConfigType<
            GetNextBusinessDayArgumentsType,
            Config
        >,
    ): ReturnType<typeof getNextBusinessDayFunction>;

    getNextBusinessHoursStart(
        getNextBusinessHoursStartArguments: WithConfigType<
            GetNextBusinessHoursStartArgumentsType,
            Config
        >,
    ): ReturnType<typeof getNextBusinessHoursStartFunction>;

    getPreviousBusinessDay(
        getPreviousBusinessDayArguments: WithConfigType<
            GetPreviousBusinessDayArgumentsType,
            Config
        >,
    ): ReturnType<typeof getPreviousBusinessDayFunction>;

    getNextClosingTime(
        getNextClosingTimeArguments: WithConfigType<
            GetNextClosingTimeArgumentsType,
            Config
        >,
    ): ReturnType<typeof getNextClosingTimeFunction>;

    getNextOpeningTime(
        getNextOpeningTimeArguments: WithConfigType<
            GetNextOpeningTimeArgumentsType,
            Config
        >,
    ): ReturnType<typeof getNextOpeningTimeFunction>;

    getNextTimeZoneTransition(
        getNextTimeZoneTransitionArguments: WithConfigType<
            GetNextTimeZoneTransitionArgumentsType,
            Config
        >,
    ): ReturnType<typeof getNextTimeZoneTransitionFunction>;

    getPreviousTimeZoneTransition(
        getPreviousTimeZoneTransitionArguments: WithConfigType<
            GetPreviousTimeZoneTransitionArgumentsType,
            Config
        >,
    ): ReturnType<typeof getPreviousTimeZoneTransitionFunction>;

    getTimeZoneTransitions(
        getTimeZoneTransitionsArguments: WithConfigType<
            GetTimeZoneTransitionsArgumentsType,
            Config
        >,
    ): ReturnType<typeof getTimeZoneTransitionsFunction>;

    getWallTimeStatus(
        getWallTimeStatusArguments: WithConfigType<
            GetWallTimeStatusArgumentsType,
            Config
        >,
    ): ReturnType<typeof getWallTimeStatusFunction>;

    getNextWeekday: typeof getNextWeekdayFunction;

    getNthWeekdayOfMonth(
        getNthWeekdayOfMonthArguments: WithConfigType<
            GetNthWeekdayOfMonthArgumentsType,
            Config
        >,
    ): ReturnType<typeof getNthWeekdayOfMonthFunction>;

    getPreviousWeekday: typeof getPreviousWeekdayFunction;

    getTimeZoneDifference(
        getTimeZoneDifferenceArguments: WithConfigType<
            GetTimeZoneDifferenceArgumentsType,
            Config
        >,
    ): ReturnType<typeof getTimeZoneDifferenceFunction>;

    getUTCOffset(
        getUTCOffsetArguments: WithConfigType<
            GetUTCOffsetArgumentsType,
            Config
        >,
    ): ReturnType<typeof getUTCOffsetFunction>;

    isAfter(
        isAfterArguments: WithConfigType<IsAfterArgumentsType, Config>,
    ): ReturnType<typeof isAfterFunction>;

    isBusinessDay(
        isBusinessDayArguments: WithConfigType<
            IsBusinessDayArgumentsType,
            Config
        >,
    ): ReturnType<typeof isBusinessDayFunction>;

    isWithinBusinessHours(
        isWithinBusinessHoursArguments: WithConfigType<
            IsWithinBusinessHoursArgumentsType,
            Config
        >,
    ): ReturnType<typeof isWithinBusinessHoursFunction>;

    listBusinessDaysInInterval(
        listBusinessDaysInIntervalArguments: WithConfigType<
            ListBusinessDaysInIntervalArgumentsType,
            Config
        >,
    ): ReturnType<typeof listBusinessDaysInIntervalFunction>;

    isBefore(
        isBeforeArguments: WithConfigType<IsBeforeArgumentsType, Config>,
    ): ReturnType<typeof isBeforeFunction>;

    isBetween(
        isBetweenArguments: WithConfigType<IsBetweenArgumentsType, Config>,
    ): ReturnType<typeof isBetweenFunction>;

    isDate: typeof isDateFunction;

    isDaylightSavingTime(
        isDaylightSavingTimeArguments: WithConfigType<
            IsDaylightSavingTimeArgumentsType,
            Config
        >,
    ): ReturnType<typeof isDaylightSavingTimeFunction>;

    isHoliday(date: DateInputType): boolean;

    isHoliday(
        isHolidayArguments: WithConfigType<IsHolidayArgumentsType, Config> & {
            includeName: true;
        },
    ): HolidayCheckType;

    isHoliday(
        isHolidayArguments: WithConfigType<IsHolidayArgumentsType, Config> & {
            includeName?: false;
        },
    ): boolean;

    isLeapYear: typeof isLeapYearFunction;

    isOpenAt(
        isOpenAtArguments: WithConfigType<IsOpenAtArgumentsType, Config>,
    ): ReturnType<typeof isOpenAtFunction>;

    isSameInstant(
        isSameInstantArguments: WithConfigType<
            IsSameInstantArgumentsType,
            Config
        >,
    ): ReturnType<typeof isSameInstantFunction>;

    isSameUnit(
        isSameUnitArguments: WithConfigType<IsSameUnitArgumentsType, Config>,
    ): ReturnType<typeof isSameUnitFunction>;

    isValidDate: typeof isValidDateFunction;

    isValidTimeZone: typeof isValidTimeZoneFunction;

    removeDuplicateDates(
        removeDuplicateDatesArguments: WithConfigType<
            RemoveDuplicateDatesArgumentsType,
            Config
        >,
    ): ReturnType<typeof removeDuplicateDatesFunction>;

    roundDuration(
        roundDurationArguments: WithConfigType<
            RoundDurationArgumentsType,
            Config
        >,
    ): ReturnType<typeof roundDurationFunction>;

    roundToUnit(
        roundToUnitArguments: WithConfigType<RoundToUnitArgumentsType, Config>,
    ): ReturnType<typeof roundToUnitFunction>;

    setDateParts(
        setDatePartsArguments: WithConfigType<
            SetDatePartsArgumentsType,
            Config
        >,
    ): ReturnType<typeof setDatePartsFunction>;

    sortDates(
        sortDatesArguments: WithConfigType<SortDatesArgumentsType, Config>,
    ): ReturnType<typeof sortDatesFunction>;

    startOfUnit(
        startOfUnitArguments: WithConfigType<StartOfUnitArgumentsType, Config>,
    ): ReturnType<typeof startOfUnitFunction>;

    subtractDuration(
        subtractDurationArguments: WithConfigType<
            SubtractDurationArgumentsType,
            Config
        >,
    ): ReturnType<typeof subtractDurationFunction>;

    toDate(
        toDateArguments: WithConfigType<ToDateArgumentsType, Config>,
    ): ReturnType<typeof toDateFunction>;

    differenceInUnit(
        differenceInUnitArguments: WithConfigType<
            DifferenceInUnitArgumentsType,
            Config
        >,
    ): ReturnType<typeof differenceInUnitFunction>;

    durationToMilliseconds(
        durationToMillisecondsArguments: WithConfigType<
            DurationToMillisecondsArgumentsType,
            Config
        >,
    ): ReturnType<typeof durationToMillisecondsFunction>;

    differenceInCalendarUnit(
        differenceInCalendarUnitArguments: WithConfigType<
            DifferenceInCalendarUnitArgumentsType,
            Config
        >,
    ): ReturnType<typeof differenceInCalendarUnitFunction>;

    differenceAsDuration(
        differenceAsDurationArguments: WithConfigType<
            DifferenceAsDurationArgumentsType,
            Config
        >,
    ): ReturnType<typeof differenceAsDurationFunction>;

    getAge(
        getAgeArguments: WithConfigType<GetAgeArgumentsType, Config>,
    ): ReturnType<typeof getAgeFunction>;

    getAgeAsDuration: typeof getAgeAsDurationFunction;

    getNextAnniversary(
        getNextAnniversaryArguments: WithConfigType<
            GetNextAnniversaryArgumentsType,
            Config
        >,
    ): ReturnType<typeof getNextAnniversaryFunction>;

    getCountdownParts(
        getCountdownPartsArguments: WithConfigType<
            GetCountdownPartsArgumentsType,
            Config
        >,
    ): ReturnType<typeof getCountdownPartsFunction>;

    isToday(
        isTodayArguments: WithConfigType<IsTodayArgumentsType, Config>,
    ): ReturnType<typeof isTodayFunction>;

    isTomorrow(
        isTomorrowArguments: WithConfigType<IsTomorrowArgumentsType, Config>,
    ): ReturnType<typeof isTomorrowFunction>;

    isYesterday(
        isYesterdayArguments: WithConfigType<IsYesterdayArgumentsType, Config>,
    ): ReturnType<typeof isYesterdayFunction>;

    isPast(
        isPastArguments: WithConfigType<IsPastArgumentsType, Config>,
    ): ReturnType<typeof isPastFunction>;

    isFuture(
        isFutureArguments: WithConfigType<IsFutureArgumentsType, Config>,
    ): ReturnType<typeof isFutureFunction>;

    isWeekend(
        isWeekendArguments: WithConfigType<IsWeekendArgumentsType, Config>,
    ): ReturnType<typeof isWeekendFunction>;

    isWithinNext(
        isWithinNextArguments: WithConfigType<
            IsWithinNextArgumentsType,
            Config
        >,
    ): ReturnType<typeof isWithinNextFunction>;

    isWithinLast(
        isWithinLastArguments: WithConfigType<
            IsWithinLastArgumentsType,
            Config
        >,
    ): ReturnType<typeof isWithinLastFunction>;

    getMillisecondsUntilNextUnit(
        getMillisecondsUntilNextUnitArguments: WithConfigType<
            GetMillisecondsUntilNextUnitArgumentsType,
            Config
        >,
    ): ReturnType<typeof getMillisecondsUntilNextUnitFunction>;

    getDayOfYear(
        getDayOfYearArguments: WithConfigType<
            GetDayOfYearArgumentsType,
            Config
        >,
    ): ReturnType<typeof getDayOfYearFunction>;

    getISOWeek(
        getISOWeekArguments: WithConfigType<GetISOWeekArgumentsType, Config>,
    ): ReturnType<typeof getISOWeekFunction>;

    getISOWeekYear(
        getISOWeekYearArguments: WithConfigType<
            GetISOWeekYearArgumentsType,
            Config
        >,
    ): ReturnType<typeof getISOWeekYearFunction>;

    getISOWeeksInYear: typeof getISOWeeksInYearFunction;

    getWeekOfYear(
        getWeekOfYearArguments: WithConfigType<
            GetWeekOfYearArgumentsType,
            Config
        >,
    ): ReturnType<typeof getWeekOfYearFunction>;

    getWeekOfMonth(
        getWeekOfMonthArguments: WithConfigType<
            GetWeekOfMonthArgumentsType,
            Config
        >,
    ): ReturnType<typeof getWeekOfMonthFunction>;

    getWeekdayNames: typeof getWeekdayNamesFunction;

    getQuarter(
        getQuarterArguments: WithConfigType<GetQuarterArgumentsType, Config>,
    ): ReturnType<typeof getQuarterFunction>;

    getSeason(
        getSeasonArguments: WithConfigType<GetSeasonArgumentsType, Config>,
    ): ReturnType<typeof getSeasonFunction>;

    getTimeOfDay(
        getTimeOfDayArguments: WithConfigType<
            GetTimeOfDayArgumentsType,
            Config
        >,
    ): ReturnType<typeof getTimeOfDayFunction>;

    listTimeZones: typeof listTimeZonesFunction;

    millisecondsToDuration(
        millisecondsToDurationArguments: WithConfigType<
            MillisecondsToDurationArgumentsType,
            Config
        >,
    ): ReturnType<typeof millisecondsToDurationFunction>;

    negateDuration: typeof negateDurationFunction;

    normalizeDuration(
        normalizeDurationArguments: WithConfigType<
            NormalizeDurationArgumentsType,
            Config
        >,
    ): ReturnType<typeof normalizeDurationFunction>;

    parseLocaleDate(
        parseLocaleDateArguments: WithConfigType<
            ParseLocaleDateArgumentsType,
            Config
        >,
    ): ReturnType<typeof parseLocaleDateFunction>;

    parseTimeOfDay: typeof parseTimeOfDayFunction;

    parseUTCOffset: typeof parseUTCOffsetFunction;

    getFiscalYear: typeof getFiscalYearFunction;

    getFiscalQuarter: typeof getFiscalQuarterFunction;

    getFiscalYearInterval: typeof getFiscalYearIntervalFunction;

    getLocaleDatePattern(
        getLocaleDatePatternArguments: WithConfigType<
            GetLocaleDatePatternArgumentsType,
            Config
        >,
    ): ReturnType<typeof getLocaleDatePatternFunction>;

    getLocaleHourCycle: typeof getLocaleHourCycleFunction;

    getLocaleWeekInfo: typeof getLocaleWeekInfoFunction;

    getMonthNames: typeof getMonthNamesFunction;

    createMonthCalendarGrid(
        createMonthCalendarGridArguments: WithConfigType<
            CreateMonthCalendarGridArgumentsType,
            Config
        >,
    ): ReturnType<typeof createMonthCalendarGridFunction>;

    formatISODate(
        formatISODateArguments: WithConfigType<
            FormatISODateArgumentsType,
            Config
        >,
    ): ReturnType<typeof formatISODateFunction>;

    formatISODateTime(
        formatISODateTimeArguments: WithConfigType<
            FormatISODateTimeArgumentsType,
            Config
        >,
    ): ReturnType<typeof formatISODateTimeFunction>;

    fromJulianDate: typeof fromJulianDateFunction;

    fromUnixSeconds: typeof fromUnixSecondsFunction;

    parseDateWithPattern(
        parseDateWithPatternArguments: WithConfigType<
            ParseDateWithPatternArgumentsType,
            Config
        >,
    ): ReturnType<typeof parseDateWithPatternFunction>;

    parseISODate(
        parseISODateArguments: WithConfigType<
            ParseISODateArgumentsType,
            Config
        >,
    ): ReturnType<typeof parseISODateFunction>;

    parseISODateTime(
        parseISODateTimeArguments: WithConfigType<
            ParseISODateTimeArgumentsType,
            Config
        >,
    ): ReturnType<typeof parseISODateTimeFunction>;

    reviveISODateTimes: typeof reviveISODateTimesFunction;

    toJulianDate: typeof toJulianDateFunction;

    toTemporalInstant: typeof toTemporalInstantFunction;

    toUnixSeconds: typeof toUnixSecondsFunction;

    formatDate(
        formatDateArguments: FormatDateCallType<Config>,
    ): ReturnType<typeof formatDateFunction>;

    formatDateRange(
        formatDateRangeArguments: WithConfigType<
            FormatDateRangeArgumentsType,
            Config
        >,
    ): ReturnType<typeof formatDateRangeFunction>;

    formatTimeOfDay(
        formatTimeOfDayArguments: WithConfigType<
            FormatTimeOfDayArgumentsType,
            Config
        >,
    ): ReturnType<typeof formatTimeOfDayFunction>;

    formatTimeZoneName(
        formatTimeZoneNameArguments: WithConfigType<
            FormatTimeZoneNameArgumentsType,
            Config
        >,
    ): ReturnType<typeof formatTimeZoneNameFunction>;

    formatDateWithStyle(
        formatDateWithStyleArguments: WithConfigType<
            FormatDateWithStyleArgumentsType,
            Config
        >,
    ): ReturnType<typeof formatDateWithStyleFunction>;

    formatUTCOffset(
        formatUTCOffsetArguments: WithConfigType<
            FormatUTCOffsetArgumentsType,
            Config
        >,
    ): ReturnType<typeof formatUTCOffsetFunction>;

    formatRelativeCalendarDay(
        formatRelativeCalendarDayArguments: WithConfigType<
            FormatRelativeCalendarDayArgumentsType,
            Config
        >,
    ): ReturnType<typeof formatRelativeCalendarDayFunction>;

    formatRelativeTime(
        formatRelativeTimeArguments: WithConfigType<
            FormatRelativeTimeArgumentsType,
            Config
        >,
    ): ReturnType<typeof formatRelativeTimeFunction>;

    getRelativeTimeParts(
        getRelativeTimePartsArguments: WithConfigType<
            GetRelativeTimePartsArgumentsType,
            Config
        >,
    ): ReturnType<typeof getRelativeTimePartsFunction>;

    formatDuration(
        formatDurationArguments: WithConfigType<
            FormatDurationArgumentsType,
            Config
        >,
    ): ReturnType<typeof formatDurationFunction>;

    formatDurationAsClock(
        formatDurationAsClockArguments: WithConfigType<
            FormatDurationAsClockArgumentsType,
            Config
        >,
    ): ReturnType<typeof formatDurationAsClockFunction>;

    formatDurationCompact(
        formatDurationCompactArguments: WithConfigType<
            FormatDurationCompactArgumentsType,
            Config
        >,
    ): ReturnType<typeof formatDurationCompactFunction>;

    formatISODuration: typeof formatISODurationFunction;

    isValidDuration: typeof isValidDurationFunction;

    parseDurationText: typeof parseDurationTextFunction;

    parseISODuration: typeof parseISODurationFunction;

    formatHTTPDate: typeof formatHTTPDateFunction;

    parseHTTPDate: typeof parseHTTPDateFunction;

    toExcelSerialDate(
        toExcelSerialDateArguments: WithConfigType<
            ToExcelSerialDateArgumentsType,
            Config
        >,
    ): ReturnType<typeof toExcelSerialDateFunction>;

    fromExcelSerialDate(
        fromExcelSerialDateArguments: WithConfigType<
            FromExcelSerialDateArgumentsType,
            Config
        >,
    ): ReturnType<typeof fromExcelSerialDateFunction>;

    fromTemporal: typeof fromTemporalFunction;

    formatRFC2822Date(
        formatRFC2822DateArguments: WithConfigType<
            FormatRFC2822DateArgumentsType,
            Config
        >,
    ): ReturnType<typeof formatRFC2822DateFunction>;

    parseRFC2822Date: typeof parseRFC2822DateFunction;
};
