import {
    applyDateTimeConfig,
    freezeDateTimeConfig,
} from "../utils/config.util.js";
import type {
    DateTimeConfigType,
    RequiredConfigKeysType,
    WithConfigType,
} from "../types/date-time-config.type.js";
import type { FormatDateParamsType } from "../format-date/format-date.type.js";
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
import { isHoliday as isHolidayFunction } from "../is-holiday/is-holiday.js";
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
import type { AddBusinessDaysParamsType } from "../add-business-days/add-business-days.type.js";
import type { AddBusinessHoursParamsType } from "../add-business-hours/add-business-hours.type.js";
import type { AddDurationsParamsType } from "../add-durations/add-durations.type.js";
import type { AddToTimeOfDayParamsType } from "../add-to-time-of-day/add-to-time-of-day.type.js";
import type { AddDurationParamsType } from "../add-duration/add-duration.type.js";
import type { ClampDateParamsType } from "../clamp-date/clamp-date.type.js";
import type { DifferenceInBusinessDaysParamsType } from "../difference-in-business-days/difference-in-business-days.type.js";
import type { DifferenceInBusinessHoursParamsType } from "../difference-in-business-hours/difference-in-business-hours.type.js";
import type { ChangeTimeZoneKeepingWallTimeParamsType } from "../change-time-zone-keeping-wall-time/change-time-zone-keeping-wall-time.type.js";
import type { CompareDatesParamsType } from "../compare-dates/compare-dates.type.js";
import type { CompareDurationsParamsType } from "../compare-durations/compare-durations.type.js";
import type { CompareTimesOfDayParamsType } from "../compare-times-of-day/compare-times-of-day.type.js";
import type { CreateDateParamsType } from "../create-date/create-date.type.js";
import type { CreateHolidayPredicateParamsType } from "../create-holiday-predicate/create-holiday-predicate.type.js";
import type { CreateIntervalParamsType } from "../create-interval/create-interval.type.js";
import type { DivideIntervalParamsType } from "../divide-interval/divide-interval.type.js";
import type { GetIntervalDurationParamsType } from "../get-interval-duration/get-interval-duration.type.js";
import type { GetIntervalGapsParamsType } from "../get-interval-gaps/get-interval-gaps.type.js";
import type { DoIntervalsOverlapParamsType } from "../do-intervals-overlap/do-intervals-overlap.type.js";
import type { GetIntervalIntersectionParamsType } from "../get-interval-intersection/get-interval-intersection.type.js";
import type { IsTimeOfDayInRangeParamsType } from "../is-time-of-day-in-range/is-time-of-day-in-range.type.js";
import type { IsWithinIntervalParamsType } from "../is-within-interval/is-within-interval.js";
import type { ListDatesInIntervalParamsType } from "../list-dates-in-interval/list-dates-in-interval.type.js";
import type { MatchesDatePatternParamsType } from "../matches-date-pattern/matches-date-pattern.js";
import type { MergeIntervalsParamsType } from "../merge-intervals/merge-intervals.type.js";
import type { SplitIntervalParamsType } from "../split-interval/split-interval.js";
import type { SubtractIntervalsParamsType } from "../subtract-intervals/subtract-intervals.js";
import type { EndOfUnitParamsType } from "../end-of-unit/end-of-unit.type.js";
import type { FindAvailableSlotsParamsType } from "../find-available-slots/find-available-slots.type.js";
import type { FindClosestDateParamsType } from "../find-closest-date/find-closest-date.type.js";
import type { FindClosestDateIndexParamsType } from "../find-closest-date-index/find-closest-date-index.type.js";
import type { GetDatePartsParamsType } from "../get-date-parts/get-date-parts.type.js";
import type { GetEasterSundayParamsType } from "../get-easter-sunday/get-easter-sunday.type.js";
import type { GetHolidayParamsType } from "../get-holiday/get-holiday.type.js";
import type { GetHolidaysInYearParamsType } from "../get-holidays-in-year/get-holidays-in-year.type.js";
import type { GetObservedDateParamsType } from "../get-observed-date/get-observed-date.type.js";
import type { GetDaysInMonthParamsType } from "../get-days-in-month/get-days-in-month.type.js";
import type { GetEarliestDateParamsType } from "../get-earliest-date/get-earliest-date.type.js";
import type { GetLatestDateParamsType } from "../get-latest-date/get-latest-date.type.js";
import type { GetNextBusinessDayParamsType } from "../get-next-business-day/get-next-business-day.js";
import type { GetNextBusinessHoursStartParamsType } from "../get-next-business-hours-start/get-next-business-hours-start.js";
import type { GetPreviousBusinessDayParamsType } from "../get-previous-business-day/get-previous-business-day.js";
import type { GetNextClosingTimeParamsType } from "../get-next-closing-time/get-next-closing-time.js";
import type { GetNextOpeningTimeParamsType } from "../get-next-opening-time/get-next-opening-time.js";
import type { GetNextTimeZoneTransitionParamsType } from "../get-next-time-zone-transition/get-next-time-zone-transition.js";
import type { GetPreviousTimeZoneTransitionParamsType } from "../get-previous-time-zone-transition/get-previous-time-zone-transition.js";
import type { GetTimeZoneTransitionsParamsType } from "../get-time-zone-transitions/get-time-zone-transitions.js";
import type { GetWallTimeStatusParamsType } from "../get-wall-time-status/get-wall-time-status.js";
import type { GetNthWeekdayOfMonthParamsType } from "../get-nth-weekday-of-month/get-nth-weekday-of-month.js";
import type { GetTimeZoneDifferenceParamsType } from "../get-time-zone-difference/get-time-zone-difference.type.js";
import type { GetUTCOffsetParamsType } from "../get-utc-offset/get-utc-offset.js";
import type { IsAfterParamsType } from "../is-after/is-after.js";
import type { IsBusinessDayParamsType } from "../is-business-day/is-business-day.js";
import type { IsWithinBusinessHoursParamsType } from "../is-within-business-hours/is-within-business-hours.js";
import type { ListBusinessDaysInIntervalParamsType } from "../list-business-days-in-interval/list-business-days-in-interval.js";
import type { IsBeforeParamsType } from "../is-before/is-before.js";
import type { IsBetweenParamsType } from "../is-between/is-between.type.js";
import type { IsDaylightSavingTimeParamsType } from "../is-daylight-saving-time/is-daylight-saving-time.js";
import type {
    HolidayCheckType,
    IsHolidayParamsType,
} from "../is-holiday/is-holiday.js";
import type { DateInputType } from "../types/date-input.type.js";
import type { IsOpenAtParamsType } from "../is-open-at/is-open-at.js";
import type { IsSameInstantParamsType } from "../is-same-instant/is-same-instant.js";
import type { IsSameUnitParamsType } from "../is-same-unit/is-same-unit.js";
import type { RemoveDuplicateDatesParamsType } from "../remove-duplicate-dates/remove-duplicate-dates.type.js";
import type { RoundDurationParamsType } from "../round-duration/round-duration.type.js";
import type { RoundToUnitParamsType } from "../round-to-unit/round-to-unit.type.js";
import type { SetDatePartsParamsType } from "../set-date-parts/set-date-parts.js";
import type { SortDatesParamsType } from "../sort-dates/sort-dates.type.js";
import type { StartOfUnitParamsType } from "../start-of-unit/start-of-unit.js";
import type { SubtractDurationParamsType } from "../subtract-duration/subtract-duration.js";
import type { ToDateParamsType } from "../to-date/to-date.js";
import type { DifferenceInUnitParamsType } from "../difference-in-unit/difference-in-unit.type.js";
import type { DurationToMillisecondsParamsType } from "../duration-to-milliseconds/duration-to-milliseconds.type.js";
import type { DifferenceInCalendarUnitParamsType } from "../difference-in-calendar-unit/difference-in-calendar-unit.type.js";
import type { DifferenceAsDurationParamsType } from "../difference-as-duration/difference-as-duration.type.js";
import type { GetAgeParamsType } from "../get-age/get-age.type.js";
import type { GetNextAnniversaryParamsType } from "../get-next-anniversary/get-next-anniversary.type.js";
import type { GetCountdownPartsParamsType } from "../get-countdown-parts/get-countdown-parts.type.js";
import type { IsTodayParamsType } from "../is-today/is-today.js";
import type { IsTomorrowParamsType } from "../is-tomorrow/is-tomorrow.js";
import type { IsYesterdayParamsType } from "../is-yesterday/is-yesterday.js";
import type { IsPastParamsType } from "../is-past/is-past.js";
import type { IsFutureParamsType } from "../is-future/is-future.js";
import type { IsWeekendParamsType } from "../is-weekend/is-weekend.type.js";
import type { IsWithinNextParamsType } from "../is-within-next/is-within-next.js";
import type { IsWithinLastParamsType } from "../is-within-last/is-within-last.js";
import type { GetMillisecondsUntilNextUnitParamsType } from "../get-milliseconds-until-next-unit/get-milliseconds-until-next-unit.js";
import type { GetDayOfYearParamsType } from "../get-day-of-year/get-day-of-year.type.js";
import type { GetISOWeekParamsType } from "../get-iso-week/get-iso-week.type.js";
import type { GetISOWeekYearParamsType } from "../get-iso-week-year/get-iso-week-year.type.js";
import type { GetWeekOfYearParamsType } from "../get-week-of-year/get-week-of-year.type.js";
import type { GetWeekOfMonthParamsType } from "../get-week-of-month/get-week-of-month.js";
import type { GetQuarterParamsType } from "../get-quarter/get-quarter.js";
import type { GetSeasonParamsType } from "../get-season/get-season.type.js";
import type { GetTimeOfDayParamsType } from "../get-time-of-day/get-time-of-day.js";
import type { MillisecondsToDurationParamsType } from "../milliseconds-to-duration/milliseconds-to-duration.type.js";
import type { NormalizeDurationParamsType } from "../normalize-duration/normalize-duration.type.js";
import type { ParseLocaleDateParamsType } from "../parse-locale-date/parse-locale-date.js";
import type { GetLocaleDatePatternParamsType } from "../get-locale-date-pattern/get-locale-date-pattern.type.js";
import type { CreateMonthCalendarGridParamsType } from "../create-month-calendar-grid/create-month-calendar-grid.type.js";
import type { FormatISODateParamsType } from "../format-iso-date/format-iso-date.js";
import type { FormatISODateTimeParamsType } from "../format-iso-date-time/format-iso-date-time.type.js";
import type { ParseDateWithPatternParamsType } from "../parse-date-with-pattern/parse-date-with-pattern.type.js";
import type { ParseISODateParamsType } from "../parse-iso-date/parse-iso-date.js";
import type { ParseISODateTimeParamsType } from "../parse-iso-date-time/parse-iso-date-time.type.js";
import type { FormatDateRangeParamsType } from "../format-date-range/format-date-range.type.js";
import type { FormatTimeOfDayParamsType } from "../format-time-of-day/format-time-of-day.type.js";
import type { FormatTimeZoneNameParamsType } from "../format-time-zone-name/format-time-zone-name.type.js";
import type { FormatDateWithStyleParamsType } from "../format-date-with-style/format-date-with-style.type.js";
import type { FormatUTCOffsetParamsType } from "../format-utc-offset/format-utc-offset.type.js";
import type { FormatRelativeCalendarDayParamsType } from "../format-relative-calendar-day/format-relative-calendar-day.type.js";
import type { FormatRelativeTimeParamsType } from "../format-relative-time/format-relative-time.type.js";
import type { GetRelativeTimePartsParamsType } from "../get-relative-time-parts/get-relative-time-parts.type.js";
import type { FormatDurationParamsType } from "../format-duration/format-duration.type.js";
import type { FormatDurationAsClockParamsType } from "../format-duration-as-clock/format-duration-as-clock.type.js";
import type { FormatDurationCompactParamsType } from "../format-duration-compact/format-duration-compact.type.js";
import type { ToExcelSerialDateParamsType } from "../to-excel-serial-date/to-excel-serial-date.type.js";
import type { FromExcelSerialDateParamsType } from "../from-excel-serial-date/from-excel-serial-date.type.js";
import type { FormatRFC2822DateParamsType } from "../format-rfc2822-date/format-rfc2822-date.type.js";

/**
 * `formatDate` params. `pattern` is optional when the config sets one.
 */
type FormatDateCallType<Config extends DateTimeConfigType> =
    "formatPattern" extends RequiredConfigKeysType<Config>
        ? Omit<WithConfigType<FormatDateParamsType, Config>, "pattern"> & {
              pattern?: string;
          }
        : WithConfigType<FormatDateParamsType, Config>;

/** The root functions with one config's defaults already applied. */
export type DateTimeInstanceType<Config extends DateTimeConfigType> = {
    addBusinessDays(
        params: WithConfigType<AddBusinessDaysParamsType, Config>,
    ): ReturnType<typeof addBusinessDaysFunction>;

    addBusinessHours(
        params: WithConfigType<AddBusinessHoursParamsType, Config>,
    ): ReturnType<typeof addBusinessHoursFunction>;

    addDurations(
        params: WithConfigType<AddDurationsParamsType, Config>,
    ): ReturnType<typeof addDurationsFunction>;

    addToTimeOfDay(
        params: WithConfigType<AddToTimeOfDayParamsType, Config>,
    ): ReturnType<typeof addToTimeOfDayFunction>;

    addDuration(
        params: WithConfigType<AddDurationParamsType, Config>,
    ): ReturnType<typeof addDurationFunction>;

    clampDate(
        params: WithConfigType<ClampDateParamsType, Config>,
    ): ReturnType<typeof clampDateFunction>;

    differenceInBusinessDays(
        params: WithConfigType<DifferenceInBusinessDaysParamsType, Config>,
    ): ReturnType<typeof differenceInBusinessDaysFunction>;

    differenceInBusinessHours(
        params: WithConfigType<DifferenceInBusinessHoursParamsType, Config>,
    ): ReturnType<typeof differenceInBusinessHoursFunction>;

    changeTimeZoneKeepingWallTime(
        params: WithConfigType<ChangeTimeZoneKeepingWallTimeParamsType, Config>,
    ): ReturnType<typeof changeTimeZoneKeepingWallTimeFunction>;

    compareDates(
        params: WithConfigType<CompareDatesParamsType, Config>,
    ): ReturnType<typeof compareDatesFunction>;

    compareDurations(
        params: WithConfigType<CompareDurationsParamsType, Config>,
    ): ReturnType<typeof compareDurationsFunction>;

    compareTimesOfDay(
        params: WithConfigType<CompareTimesOfDayParamsType, Config>,
    ): ReturnType<typeof compareTimesOfDayFunction>;

    createDate(
        params: WithConfigType<CreateDateParamsType, Config>,
    ): ReturnType<typeof createDateFunction>;

    createHolidayPredicate(
        params: WithConfigType<CreateHolidayPredicateParamsType, Config>,
    ): ReturnType<typeof createHolidayPredicateFunction>;

    createInterval(
        params: WithConfigType<CreateIntervalParamsType, Config>,
    ): ReturnType<typeof createIntervalFunction>;

    divideInterval(
        params: WithConfigType<DivideIntervalParamsType, Config>,
    ): ReturnType<typeof divideIntervalFunction>;

    getIntervalDuration(
        params: WithConfigType<GetIntervalDurationParamsType, Config>,
    ): ReturnType<typeof getIntervalDurationFunction>;

    getIntervalGaps(
        params: WithConfigType<GetIntervalGapsParamsType, Config>,
    ): ReturnType<typeof getIntervalGapsFunction>;

    doIntervalsOverlap(
        params: WithConfigType<DoIntervalsOverlapParamsType, Config>,
    ): ReturnType<typeof doIntervalsOverlapFunction>;

    getIntervalIntersection(
        params: WithConfigType<GetIntervalIntersectionParamsType, Config>,
    ): ReturnType<typeof getIntervalIntersectionFunction>;

    isValidInterval: typeof isValidIntervalFunction;

    isTimeOfDayInRange(
        params: WithConfigType<IsTimeOfDayInRangeParamsType, Config>,
    ): ReturnType<typeof isTimeOfDayInRangeFunction>;

    isWithinInterval(
        params: WithConfigType<IsWithinIntervalParamsType, Config>,
    ): ReturnType<typeof isWithinIntervalFunction>;

    listDatesInInterval(
        params: WithConfigType<ListDatesInIntervalParamsType, Config>,
    ): ReturnType<typeof listDatesInIntervalFunction>;

    matchesDatePattern(
        params: WithConfigType<MatchesDatePatternParamsType, Config>,
    ): ReturnType<typeof matchesDatePatternFunction>;

    mergeIntervals(
        params: WithConfigType<MergeIntervalsParamsType, Config>,
    ): ReturnType<typeof mergeIntervalsFunction>;

    splitInterval(
        params: WithConfigType<SplitIntervalParamsType, Config>,
    ): ReturnType<typeof splitIntervalFunction>;

    subtractIntervals(
        params: WithConfigType<SubtractIntervalsParamsType, Config>,
    ): ReturnType<typeof subtractIntervalsFunction>;

    endOfUnit(
        params: WithConfigType<EndOfUnitParamsType, Config>,
    ): ReturnType<typeof endOfUnitFunction>;

    findAvailableSlots(
        params: WithConfigType<FindAvailableSlotsParamsType, Config>,
    ): ReturnType<typeof findAvailableSlotsFunction>;

    findClosestDate(
        params: WithConfigType<FindClosestDateParamsType, Config>,
    ): ReturnType<typeof findClosestDateFunction>;

    findClosestDateIndex(
        params: WithConfigType<FindClosestDateIndexParamsType, Config>,
    ): ReturnType<typeof findClosestDateIndexFunction>;

    getDateParts(
        params: WithConfigType<GetDatePartsParamsType, Config>,
    ): ReturnType<typeof getDatePartsFunction>;

    getEasterSunday(
        params: WithConfigType<GetEasterSundayParamsType, Config>,
    ): ReturnType<typeof getEasterSundayFunction>;

    getHoliday(
        params: WithConfigType<GetHolidayParamsType, Config>,
    ): ReturnType<typeof getHolidayFunction>;

    getHolidaysInYear(
        params: WithConfigType<GetHolidaysInYearParamsType, Config>,
    ): ReturnType<typeof getHolidaysInYearFunction>;

    getObservedDate(
        params: WithConfigType<GetObservedDateParamsType, Config>,
    ): ReturnType<typeof getObservedDateFunction>;

    getDaysInMonth(
        params: WithConfigType<GetDaysInMonthParamsType, Config>,
    ): ReturnType<typeof getDaysInMonthFunction>;

    getDaysInYear: typeof getDaysInYearFunction;

    getEarliestDate(
        params: WithConfigType<GetEarliestDateParamsType, Config>,
    ): ReturnType<typeof getEarliestDateFunction>;

    getLatestDate(
        params: WithConfigType<GetLatestDateParamsType, Config>,
    ): ReturnType<typeof getLatestDateFunction>;

    getLocalTimeZone: typeof getLocalTimeZoneFunction;

    getNextBusinessDay(
        params: WithConfigType<GetNextBusinessDayParamsType, Config>,
    ): ReturnType<typeof getNextBusinessDayFunction>;

    getNextBusinessHoursStart(
        params: WithConfigType<GetNextBusinessHoursStartParamsType, Config>,
    ): ReturnType<typeof getNextBusinessHoursStartFunction>;

    getPreviousBusinessDay(
        params: WithConfigType<GetPreviousBusinessDayParamsType, Config>,
    ): ReturnType<typeof getPreviousBusinessDayFunction>;

    getNextClosingTime(
        params: WithConfigType<GetNextClosingTimeParamsType, Config>,
    ): ReturnType<typeof getNextClosingTimeFunction>;

    getNextOpeningTime(
        params: WithConfigType<GetNextOpeningTimeParamsType, Config>,
    ): ReturnType<typeof getNextOpeningTimeFunction>;

    getNextTimeZoneTransition(
        params: WithConfigType<GetNextTimeZoneTransitionParamsType, Config>,
    ): ReturnType<typeof getNextTimeZoneTransitionFunction>;

    getPreviousTimeZoneTransition(
        params: WithConfigType<GetPreviousTimeZoneTransitionParamsType, Config>,
    ): ReturnType<typeof getPreviousTimeZoneTransitionFunction>;

    getTimeZoneTransitions(
        params: WithConfigType<GetTimeZoneTransitionsParamsType, Config>,
    ): ReturnType<typeof getTimeZoneTransitionsFunction>;

    getWallTimeStatus(
        params: WithConfigType<GetWallTimeStatusParamsType, Config>,
    ): ReturnType<typeof getWallTimeStatusFunction>;

    getNextWeekday: typeof getNextWeekdayFunction;

    getNthWeekdayOfMonth(
        params: WithConfigType<GetNthWeekdayOfMonthParamsType, Config>,
    ): ReturnType<typeof getNthWeekdayOfMonthFunction>;

    getPreviousWeekday: typeof getPreviousWeekdayFunction;

    getTimeZoneDifference(
        params: WithConfigType<GetTimeZoneDifferenceParamsType, Config>,
    ): ReturnType<typeof getTimeZoneDifferenceFunction>;

    getUTCOffset(
        params: WithConfigType<GetUTCOffsetParamsType, Config>,
    ): ReturnType<typeof getUTCOffsetFunction>;

    isAfter(
        params: WithConfigType<IsAfterParamsType, Config>,
    ): ReturnType<typeof isAfterFunction>;

    isBusinessDay(
        params: WithConfigType<IsBusinessDayParamsType, Config>,
    ): ReturnType<typeof isBusinessDayFunction>;

    isWithinBusinessHours(
        params: WithConfigType<IsWithinBusinessHoursParamsType, Config>,
    ): ReturnType<typeof isWithinBusinessHoursFunction>;

    listBusinessDaysInInterval(
        params: WithConfigType<ListBusinessDaysInIntervalParamsType, Config>,
    ): ReturnType<typeof listBusinessDaysInIntervalFunction>;

    isBefore(
        params: WithConfigType<IsBeforeParamsType, Config>,
    ): ReturnType<typeof isBeforeFunction>;

    isBetween(
        params: WithConfigType<IsBetweenParamsType, Config>,
    ): ReturnType<typeof isBetweenFunction>;

    isDate: typeof isDateFunction;

    isDaylightSavingTime(
        params: WithConfigType<IsDaylightSavingTimeParamsType, Config>,
    ): ReturnType<typeof isDaylightSavingTimeFunction>;

    isHoliday(date: DateInputType): boolean;

    isHoliday(
        params: WithConfigType<IsHolidayParamsType, Config> & {
            includeName: true;
        },
    ): HolidayCheckType;

    isHoliday(
        params: WithConfigType<IsHolidayParamsType, Config> & {
            includeName?: false;
        },
    ): boolean;

    isLeapYear: typeof isLeapYearFunction;

    isOpenAt(
        params: WithConfigType<IsOpenAtParamsType, Config>,
    ): ReturnType<typeof isOpenAtFunction>;

    isSameInstant(
        params: WithConfigType<IsSameInstantParamsType, Config>,
    ): ReturnType<typeof isSameInstantFunction>;

    isSameUnit(
        params: WithConfigType<IsSameUnitParamsType, Config>,
    ): ReturnType<typeof isSameUnitFunction>;

    isValidDate: typeof isValidDateFunction;

    isValidTimeZone: typeof isValidTimeZoneFunction;

    removeDuplicateDates(
        params: WithConfigType<RemoveDuplicateDatesParamsType, Config>,
    ): ReturnType<typeof removeDuplicateDatesFunction>;

    roundDuration(
        params: WithConfigType<RoundDurationParamsType, Config>,
    ): ReturnType<typeof roundDurationFunction>;

    roundToUnit(
        params: WithConfigType<RoundToUnitParamsType, Config>,
    ): ReturnType<typeof roundToUnitFunction>;

    setDateParts(
        params: WithConfigType<SetDatePartsParamsType, Config>,
    ): ReturnType<typeof setDatePartsFunction>;

    sortDates(
        params: WithConfigType<SortDatesParamsType, Config>,
    ): ReturnType<typeof sortDatesFunction>;

    startOfUnit(
        params: WithConfigType<StartOfUnitParamsType, Config>,
    ): ReturnType<typeof startOfUnitFunction>;

    subtractDuration(
        params: WithConfigType<SubtractDurationParamsType, Config>,
    ): ReturnType<typeof subtractDurationFunction>;

    toDate(
        params: WithConfigType<ToDateParamsType, Config>,
    ): ReturnType<typeof toDateFunction>;

    differenceInUnit(
        params: WithConfigType<DifferenceInUnitParamsType, Config>,
    ): ReturnType<typeof differenceInUnitFunction>;

    durationToMilliseconds(
        params: WithConfigType<DurationToMillisecondsParamsType, Config>,
    ): ReturnType<typeof durationToMillisecondsFunction>;

    differenceInCalendarUnit(
        params: WithConfigType<DifferenceInCalendarUnitParamsType, Config>,
    ): ReturnType<typeof differenceInCalendarUnitFunction>;

    differenceAsDuration(
        params: WithConfigType<DifferenceAsDurationParamsType, Config>,
    ): ReturnType<typeof differenceAsDurationFunction>;

    getAge(
        params: WithConfigType<GetAgeParamsType, Config>,
    ): ReturnType<typeof getAgeFunction>;

    getAgeAsDuration: typeof getAgeAsDurationFunction;

    getNextAnniversary(
        params: WithConfigType<GetNextAnniversaryParamsType, Config>,
    ): ReturnType<typeof getNextAnniversaryFunction>;

    getCountdownParts(
        params: WithConfigType<GetCountdownPartsParamsType, Config>,
    ): ReturnType<typeof getCountdownPartsFunction>;

    isToday(
        params: WithConfigType<IsTodayParamsType, Config>,
    ): ReturnType<typeof isTodayFunction>;

    isTomorrow(
        params: WithConfigType<IsTomorrowParamsType, Config>,
    ): ReturnType<typeof isTomorrowFunction>;

    isYesterday(
        params: WithConfigType<IsYesterdayParamsType, Config>,
    ): ReturnType<typeof isYesterdayFunction>;

    isPast(
        params: WithConfigType<IsPastParamsType, Config>,
    ): ReturnType<typeof isPastFunction>;

    isFuture(
        params: WithConfigType<IsFutureParamsType, Config>,
    ): ReturnType<typeof isFutureFunction>;

    isWeekend(
        params: WithConfigType<IsWeekendParamsType, Config>,
    ): ReturnType<typeof isWeekendFunction>;

    isWithinNext(
        params: WithConfigType<IsWithinNextParamsType, Config>,
    ): ReturnType<typeof isWithinNextFunction>;

    isWithinLast(
        params: WithConfigType<IsWithinLastParamsType, Config>,
    ): ReturnType<typeof isWithinLastFunction>;

    getMillisecondsUntilNextUnit(
        params: WithConfigType<GetMillisecondsUntilNextUnitParamsType, Config>,
    ): ReturnType<typeof getMillisecondsUntilNextUnitFunction>;

    getDayOfYear(
        params: WithConfigType<GetDayOfYearParamsType, Config>,
    ): ReturnType<typeof getDayOfYearFunction>;

    getISOWeek(
        params: WithConfigType<GetISOWeekParamsType, Config>,
    ): ReturnType<typeof getISOWeekFunction>;

    getISOWeekYear(
        params: WithConfigType<GetISOWeekYearParamsType, Config>,
    ): ReturnType<typeof getISOWeekYearFunction>;

    getISOWeeksInYear: typeof getISOWeeksInYearFunction;

    getWeekOfYear(
        params: WithConfigType<GetWeekOfYearParamsType, Config>,
    ): ReturnType<typeof getWeekOfYearFunction>;

    getWeekOfMonth(
        params: WithConfigType<GetWeekOfMonthParamsType, Config>,
    ): ReturnType<typeof getWeekOfMonthFunction>;

    getWeekdayNames: typeof getWeekdayNamesFunction;

    getQuarter(
        params: WithConfigType<GetQuarterParamsType, Config>,
    ): ReturnType<typeof getQuarterFunction>;

    getSeason(
        params: WithConfigType<GetSeasonParamsType, Config>,
    ): ReturnType<typeof getSeasonFunction>;

    getTimeOfDay(
        params: WithConfigType<GetTimeOfDayParamsType, Config>,
    ): ReturnType<typeof getTimeOfDayFunction>;

    listTimeZones: typeof listTimeZonesFunction;

    millisecondsToDuration(
        params: WithConfigType<MillisecondsToDurationParamsType, Config>,
    ): ReturnType<typeof millisecondsToDurationFunction>;

    negateDuration: typeof negateDurationFunction;

    normalizeDuration(
        params: WithConfigType<NormalizeDurationParamsType, Config>,
    ): ReturnType<typeof normalizeDurationFunction>;

    parseLocaleDate(
        params: WithConfigType<ParseLocaleDateParamsType, Config>,
    ): ReturnType<typeof parseLocaleDateFunction>;

    parseTimeOfDay: typeof parseTimeOfDayFunction;

    parseUTCOffset: typeof parseUTCOffsetFunction;

    getFiscalYear: typeof getFiscalYearFunction;

    getFiscalQuarter: typeof getFiscalQuarterFunction;

    getFiscalYearInterval: typeof getFiscalYearIntervalFunction;

    getLocaleDatePattern(
        params: WithConfigType<GetLocaleDatePatternParamsType, Config>,
    ): ReturnType<typeof getLocaleDatePatternFunction>;

    getLocaleHourCycle: typeof getLocaleHourCycleFunction;

    getLocaleWeekInfo: typeof getLocaleWeekInfoFunction;

    getMonthNames: typeof getMonthNamesFunction;

    createMonthCalendarGrid(
        params: WithConfigType<CreateMonthCalendarGridParamsType, Config>,
    ): ReturnType<typeof createMonthCalendarGridFunction>;

    formatISODate(
        params: WithConfigType<FormatISODateParamsType, Config>,
    ): ReturnType<typeof formatISODateFunction>;

    formatISODateTime(
        params: WithConfigType<FormatISODateTimeParamsType, Config>,
    ): ReturnType<typeof formatISODateTimeFunction>;

    fromJulianDate: typeof fromJulianDateFunction;

    fromUnixSeconds: typeof fromUnixSecondsFunction;

    parseDateWithPattern(
        params: WithConfigType<ParseDateWithPatternParamsType, Config>,
    ): ReturnType<typeof parseDateWithPatternFunction>;

    parseISODate(
        params: WithConfigType<ParseISODateParamsType, Config>,
    ): ReturnType<typeof parseISODateFunction>;

    parseISODateTime(
        params: WithConfigType<ParseISODateTimeParamsType, Config>,
    ): ReturnType<typeof parseISODateTimeFunction>;

    reviveISODateTimes: typeof reviveISODateTimesFunction;

    toJulianDate: typeof toJulianDateFunction;

    toTemporalInstant: typeof toTemporalInstantFunction;

    toUnixSeconds: typeof toUnixSecondsFunction;

    formatDate(
        params: FormatDateCallType<Config>,
    ): ReturnType<typeof formatDateFunction>;

    formatDateRange(
        params: WithConfigType<FormatDateRangeParamsType, Config>,
    ): ReturnType<typeof formatDateRangeFunction>;

    formatTimeOfDay(
        params: WithConfigType<FormatTimeOfDayParamsType, Config>,
    ): ReturnType<typeof formatTimeOfDayFunction>;

    formatTimeZoneName(
        params: WithConfigType<FormatTimeZoneNameParamsType, Config>,
    ): ReturnType<typeof formatTimeZoneNameFunction>;

    formatDateWithStyle(
        params: WithConfigType<FormatDateWithStyleParamsType, Config>,
    ): ReturnType<typeof formatDateWithStyleFunction>;

    formatUTCOffset(
        params: WithConfigType<FormatUTCOffsetParamsType, Config>,
    ): ReturnType<typeof formatUTCOffsetFunction>;

    formatRelativeCalendarDay(
        params: WithConfigType<FormatRelativeCalendarDayParamsType, Config>,
    ): ReturnType<typeof formatRelativeCalendarDayFunction>;

    formatRelativeTime(
        params: WithConfigType<FormatRelativeTimeParamsType, Config>,
    ): ReturnType<typeof formatRelativeTimeFunction>;

    getRelativeTimeParts(
        params: WithConfigType<GetRelativeTimePartsParamsType, Config>,
    ): ReturnType<typeof getRelativeTimePartsFunction>;

    formatDuration(
        params: WithConfigType<FormatDurationParamsType, Config>,
    ): ReturnType<typeof formatDurationFunction>;

    formatDurationAsClock(
        params: WithConfigType<FormatDurationAsClockParamsType, Config>,
    ): ReturnType<typeof formatDurationAsClockFunction>;

    formatDurationCompact(
        params: WithConfigType<FormatDurationCompactParamsType, Config>,
    ): ReturnType<typeof formatDurationCompactFunction>;

    formatISODuration: typeof formatISODurationFunction;

    isValidDuration: typeof isValidDurationFunction;

    parseDurationText: typeof parseDurationTextFunction;

    parseISODuration: typeof parseISODurationFunction;

    formatHTTPDate: typeof formatHTTPDateFunction;

    parseHTTPDate: typeof parseHTTPDateFunction;

    toExcelSerialDate(
        params: WithConfigType<ToExcelSerialDateParamsType, Config>,
    ): ReturnType<typeof toExcelSerialDateFunction>;

    fromExcelSerialDate(
        params: WithConfigType<FromExcelSerialDateParamsType, Config>,
    ): ReturnType<typeof fromExcelSerialDateFunction>;

    fromTemporal: typeof fromTemporalFunction;

    formatRFC2822Date(
        params: WithConfigType<FormatRFC2822DateParamsType, Config>,
    ): ReturnType<typeof formatRFC2822DateFunction>;

    parseRFC2822Date: typeof parseRFC2822DateFunction;
};

/**
 * Builds a date-time toolkit with defaults bound in.
 *
 * The returned object has no shared mutable state. Two instances can use
 * different zones, calendars, and clocks at the same time. The config is
 * checked once and then frozen. Standalone functions keep the built-in
 * defaults: Monday week start, the system time zone, an empty holiday
 * list, and Monday through Friday business days.
 *
 * @param config - Defaults for every call. Omit it to keep the built-in defaults.
 * @throws {@link TypeError} When a config field has the wrong type.
 * @throws {@link RangeError} When a zone, locale, weekday, or other setting is unusable.
 * @example
 * const dateTime = createDateTime({
 *   weekStartsOn: 7,
 *   timeZone: "Asia/Kolkata",
 * });
 */
export function createDateTime<
    const Config extends DateTimeConfigType = DateTimeConfigType,
>(config?: Config): DateTimeInstanceType<Config> {
    const frozen = freezeDateTimeConfig(config);
    return {
        addBusinessDays(params) {
            return addBusinessDaysFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof addBusinessDaysFunction
                >[0],
            );
        },

        addBusinessHours(params) {
            return addBusinessHoursFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof addBusinessHoursFunction
                >[0],
            );
        },

        addDurations(params) {
            return addDurationsFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof addDurationsFunction
                >[0],
            );
        },

        addToTimeOfDay(params) {
            return addToTimeOfDayFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof addToTimeOfDayFunction
                >[0],
            );
        },

        addDuration(params) {
            return addDurationFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof addDurationFunction
                >[0],
            );
        },

        clampDate(params) {
            return clampDateFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof clampDateFunction
                >[0],
            );
        },

        differenceInBusinessDays(params) {
            return differenceInBusinessDaysFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof differenceInBusinessDaysFunction
                >[0],
            );
        },

        differenceInBusinessHours(params) {
            return differenceInBusinessHoursFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof differenceInBusinessHoursFunction
                >[0],
            );
        },

        changeTimeZoneKeepingWallTime(params) {
            return changeTimeZoneKeepingWallTimeFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof changeTimeZoneKeepingWallTimeFunction
                >[0],
            );
        },

        compareDates(params) {
            return compareDatesFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof compareDatesFunction
                >[0],
            );
        },

        compareDurations(params) {
            return compareDurationsFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof compareDurationsFunction
                >[0],
            );
        },

        compareTimesOfDay(params) {
            return compareTimesOfDayFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof compareTimesOfDayFunction
                >[0],
            );
        },

        createDate(params) {
            return createDateFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof createDateFunction
                >[0],
            );
        },

        createHolidayPredicate(params) {
            return createHolidayPredicateFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof createHolidayPredicateFunction
                >[0],
            );
        },

        createInterval(params) {
            return createIntervalFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof createIntervalFunction
                >[0],
            );
        },

        divideInterval(params) {
            return divideIntervalFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof divideIntervalFunction
                >[0],
            );
        },

        getIntervalDuration(params) {
            return getIntervalDurationFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getIntervalDurationFunction
                >[0],
            );
        },

        getIntervalGaps(params) {
            return getIntervalGapsFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getIntervalGapsFunction
                >[0],
            );
        },

        doIntervalsOverlap(params) {
            return doIntervalsOverlapFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof doIntervalsOverlapFunction
                >[0],
            );
        },

        getIntervalIntersection(params) {
            return getIntervalIntersectionFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getIntervalIntersectionFunction
                >[0],
            );
        },

        isValidInterval: isValidIntervalFunction,

        isTimeOfDayInRange(params) {
            return isTimeOfDayInRangeFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof isTimeOfDayInRangeFunction
                >[0],
            );
        },

        isWithinInterval(params) {
            return isWithinIntervalFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof isWithinIntervalFunction
                >[0],
            );
        },

        listDatesInInterval(params) {
            return listDatesInIntervalFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof listDatesInIntervalFunction
                >[0],
            );
        },

        matchesDatePattern(params) {
            return matchesDatePatternFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof matchesDatePatternFunction
                >[0],
            );
        },

        mergeIntervals(params) {
            return mergeIntervalsFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof mergeIntervalsFunction
                >[0],
            );
        },

        splitInterval(params) {
            return splitIntervalFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof splitIntervalFunction
                >[0],
            );
        },

        subtractIntervals(params) {
            return subtractIntervalsFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof subtractIntervalsFunction
                >[0],
            );
        },

        endOfUnit(params) {
            return endOfUnitFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof endOfUnitFunction
                >[0],
            );
        },

        findAvailableSlots(params) {
            return findAvailableSlotsFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof findAvailableSlotsFunction
                >[0],
            );
        },

        findClosestDate(params) {
            return findClosestDateFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof findClosestDateFunction
                >[0],
            );
        },

        findClosestDateIndex(params) {
            return findClosestDateIndexFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof findClosestDateIndexFunction
                >[0],
            );
        },

        getDateParts(params) {
            return getDatePartsFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getDatePartsFunction
                >[0],
            );
        },

        getEasterSunday(params) {
            return getEasterSundayFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getEasterSundayFunction
                >[0],
            );
        },

        getHoliday(params) {
            return getHolidayFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getHolidayFunction
                >[0],
            );
        },

        getHolidaysInYear(params) {
            return getHolidaysInYearFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getHolidaysInYearFunction
                >[0],
            );
        },

        getObservedDate(params) {
            return getObservedDateFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getObservedDateFunction
                >[0],
            );
        },

        getDaysInMonth(params) {
            return getDaysInMonthFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getDaysInMonthFunction
                >[0],
            );
        },

        getDaysInYear: getDaysInYearFunction,

        getEarliestDate(params) {
            return getEarliestDateFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getEarliestDateFunction
                >[0],
            );
        },

        getLatestDate(params) {
            return getLatestDateFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getLatestDateFunction
                >[0],
            );
        },

        getLocalTimeZone: getLocalTimeZoneFunction,

        getNextBusinessDay(params) {
            return getNextBusinessDayFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getNextBusinessDayFunction
                >[0],
            );
        },

        getNextBusinessHoursStart(params) {
            return getNextBusinessHoursStartFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getNextBusinessHoursStartFunction
                >[0],
            );
        },

        getPreviousBusinessDay(params) {
            return getPreviousBusinessDayFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getPreviousBusinessDayFunction
                >[0],
            );
        },

        getNextClosingTime(params) {
            return getNextClosingTimeFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getNextClosingTimeFunction
                >[0],
            );
        },

        getNextOpeningTime(params) {
            return getNextOpeningTimeFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getNextOpeningTimeFunction
                >[0],
            );
        },

        getNextTimeZoneTransition(params) {
            return getNextTimeZoneTransitionFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getNextTimeZoneTransitionFunction
                >[0],
            );
        },

        getPreviousTimeZoneTransition(params) {
            return getPreviousTimeZoneTransitionFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getPreviousTimeZoneTransitionFunction
                >[0],
            );
        },

        getTimeZoneTransitions(params) {
            return getTimeZoneTransitionsFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getTimeZoneTransitionsFunction
                >[0],
            );
        },

        getWallTimeStatus(params) {
            return getWallTimeStatusFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getWallTimeStatusFunction
                >[0],
            );
        },

        getNextWeekday: getNextWeekdayFunction,

        getNthWeekdayOfMonth(params) {
            return getNthWeekdayOfMonthFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getNthWeekdayOfMonthFunction
                >[0],
            );
        },

        getPreviousWeekday: getPreviousWeekdayFunction,

        getTimeZoneDifference(params) {
            return getTimeZoneDifferenceFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getTimeZoneDifferenceFunction
                >[0],
            );
        },

        getUTCOffset(params) {
            return getUTCOffsetFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getUTCOffsetFunction
                >[0],
            );
        },

        isAfter(params) {
            return isAfterFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof isAfterFunction
                >[0],
            );
        },

        isBusinessDay(params) {
            return isBusinessDayFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof isBusinessDayFunction
                >[0],
            );
        },

        isWithinBusinessHours(params) {
            return isWithinBusinessHoursFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof isWithinBusinessHoursFunction
                >[0],
            );
        },

        listBusinessDaysInInterval(params) {
            return listBusinessDaysInIntervalFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof listBusinessDaysInIntervalFunction
                >[0],
            );
        },

        isBefore(params) {
            return isBeforeFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof isBeforeFunction
                >[0],
            );
        },

        isBetween(params) {
            return isBetweenFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof isBetweenFunction
                >[0],
            );
        },

        isDate: isDateFunction,

        isDaylightSavingTime(params) {
            return isDaylightSavingTimeFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof isDaylightSavingTimeFunction
                >[0],
            );
        },

        isHoliday: ((
            dateOrParams:
                | DateInputType
                | WithConfigType<IsHolidayParamsType, Config>
                | (WithConfigType<IsHolidayParamsType, Config> & {
                      includeName: true;
                  }),
        ) => {
            if (
                typeof dateOrParams === "object" &&
                dateOrParams !== null &&
                !(dateOrParams instanceof Date) &&
                "date" in dateOrParams
            ) {
                return isHolidayFunction(
                    applyDateTimeConfig({
                        config: frozen,
                        params: dateOrParams,
                    }) as Parameters<typeof isHolidayFunction>[0],
                );
            }
            return isHolidayFunction(
                applyDateTimeConfig({
                    config: frozen,
                    params: {
                        date: dateOrParams,
                    },
                }) as Parameters<typeof isHolidayFunction>[0],
            );
        }) as DateTimeInstanceType<Config>["isHoliday"],

        isLeapYear: isLeapYearFunction,

        isOpenAt(params) {
            return isOpenAtFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof isOpenAtFunction
                >[0],
            );
        },

        isSameInstant(params) {
            return isSameInstantFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof isSameInstantFunction
                >[0],
            );
        },

        isSameUnit(params) {
            return isSameUnitFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof isSameUnitFunction
                >[0],
            );
        },

        isValidDate: isValidDateFunction,

        isValidTimeZone: isValidTimeZoneFunction,

        removeDuplicateDates(params) {
            return removeDuplicateDatesFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof removeDuplicateDatesFunction
                >[0],
            );
        },

        roundDuration(params) {
            return roundDurationFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof roundDurationFunction
                >[0],
            );
        },

        roundToUnit(params) {
            return roundToUnitFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof roundToUnitFunction
                >[0],
            );
        },

        setDateParts(params) {
            return setDatePartsFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof setDatePartsFunction
                >[0],
            );
        },

        sortDates(params) {
            return sortDatesFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof sortDatesFunction
                >[0],
            );
        },

        startOfUnit(params) {
            return startOfUnitFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof startOfUnitFunction
                >[0],
            );
        },

        subtractDuration(params) {
            return subtractDurationFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof subtractDurationFunction
                >[0],
            );
        },

        toDate(params) {
            return toDateFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof toDateFunction
                >[0],
            );
        },

        differenceInUnit(params) {
            return differenceInUnitFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof differenceInUnitFunction
                >[0],
            );
        },

        durationToMilliseconds(params) {
            return durationToMillisecondsFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof durationToMillisecondsFunction
                >[0],
            );
        },

        differenceInCalendarUnit(params) {
            return differenceInCalendarUnitFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof differenceInCalendarUnitFunction
                >[0],
            );
        },

        differenceAsDuration(params) {
            return differenceAsDurationFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof differenceAsDurationFunction
                >[0],
            );
        },

        getAge(params) {
            return getAgeFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getAgeFunction
                >[0],
            );
        },

        getAgeAsDuration: getAgeAsDurationFunction,

        getNextAnniversary(params) {
            return getNextAnniversaryFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getNextAnniversaryFunction
                >[0],
            );
        },

        getCountdownParts(params) {
            return getCountdownPartsFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getCountdownPartsFunction
                >[0],
            );
        },

        isToday(params) {
            return isTodayFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof isTodayFunction
                >[0],
            );
        },

        isTomorrow(params) {
            return isTomorrowFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof isTomorrowFunction
                >[0],
            );
        },

        isYesterday(params) {
            return isYesterdayFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof isYesterdayFunction
                >[0],
            );
        },

        isPast(params) {
            return isPastFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof isPastFunction
                >[0],
            );
        },

        isFuture(params) {
            return isFutureFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof isFutureFunction
                >[0],
            );
        },

        isWeekend(params) {
            return isWeekendFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof isWeekendFunction
                >[0],
            );
        },

        isWithinNext(params) {
            return isWithinNextFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof isWithinNextFunction
                >[0],
            );
        },

        isWithinLast(params) {
            return isWithinLastFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof isWithinLastFunction
                >[0],
            );
        },

        getMillisecondsUntilNextUnit(params) {
            return getMillisecondsUntilNextUnitFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getMillisecondsUntilNextUnitFunction
                >[0],
            );
        },

        getDayOfYear(params) {
            return getDayOfYearFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getDayOfYearFunction
                >[0],
            );
        },

        getISOWeek(params) {
            return getISOWeekFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getISOWeekFunction
                >[0],
            );
        },

        getISOWeekYear(params) {
            return getISOWeekYearFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getISOWeekYearFunction
                >[0],
            );
        },

        getISOWeeksInYear: getISOWeeksInYearFunction,

        getWeekOfYear(params) {
            return getWeekOfYearFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getWeekOfYearFunction
                >[0],
            );
        },

        getWeekOfMonth(params) {
            return getWeekOfMonthFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getWeekOfMonthFunction
                >[0],
            );
        },

        getWeekdayNames: getWeekdayNamesFunction,

        getQuarter(params) {
            return getQuarterFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getQuarterFunction
                >[0],
            );
        },

        getSeason(params) {
            return getSeasonFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getSeasonFunction
                >[0],
            );
        },

        getTimeOfDay(params) {
            return getTimeOfDayFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getTimeOfDayFunction
                >[0],
            );
        },

        listTimeZones: listTimeZonesFunction,

        millisecondsToDuration(params) {
            return millisecondsToDurationFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof millisecondsToDurationFunction
                >[0],
            );
        },

        negateDuration: negateDurationFunction,

        normalizeDuration(params) {
            return normalizeDurationFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof normalizeDurationFunction
                >[0],
            );
        },

        parseLocaleDate(params) {
            return parseLocaleDateFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof parseLocaleDateFunction
                >[0],
            );
        },

        parseTimeOfDay: parseTimeOfDayFunction,

        parseUTCOffset: parseUTCOffsetFunction,

        getFiscalYear: getFiscalYearFunction,

        getFiscalQuarter: getFiscalQuarterFunction,

        getFiscalYearInterval: getFiscalYearIntervalFunction,

        getLocaleDatePattern(params) {
            return getLocaleDatePatternFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof getLocaleDatePatternFunction
                >[0],
            );
        },

        getLocaleHourCycle(locale) {
            const configured =
                typeof frozen.locale === "string" ? frozen.locale : undefined;
            return getLocaleHourCycleFunction(locale ?? configured);
        },

        getLocaleWeekInfo(locale) {
            const configured =
                typeof frozen.locale === "string" ? frozen.locale : undefined;
            return getLocaleWeekInfoFunction(locale ?? configured);
        },

        getMonthNames: getMonthNamesFunction,

        createMonthCalendarGrid(params) {
            return createMonthCalendarGridFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof createMonthCalendarGridFunction
                >[0],
            );
        },

        formatISODate(params) {
            return formatISODateFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof formatISODateFunction
                >[0],
            );
        },

        formatISODateTime(params) {
            return formatISODateTimeFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof formatISODateTimeFunction
                >[0],
            );
        },

        fromJulianDate: fromJulianDateFunction,

        fromUnixSeconds: fromUnixSecondsFunction,

        parseDateWithPattern(params) {
            return parseDateWithPatternFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof parseDateWithPatternFunction
                >[0],
            );
        },

        parseISODate(params) {
            return parseISODateFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof parseISODateFunction
                >[0],
            );
        },

        parseISODateTime(params) {
            return parseISODateTimeFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof parseISODateTimeFunction
                >[0],
            );
        },

        reviveISODateTimes: reviveISODateTimesFunction,

        toJulianDate: toJulianDateFunction,

        toTemporalInstant: toTemporalInstantFunction,

        toUnixSeconds: toUnixSecondsFunction,

        formatDate(params) {
            return formatDateFunction(
                applyDateTimeConfig({
                    config: frozen,
                    params,
                    extras: {
                        pattern: true,
                    },
                }) as Parameters<typeof formatDateFunction>[0],
            );
        },

        formatDateRange(params) {
            return formatDateRangeFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof formatDateRangeFunction
                >[0],
            );
        },

        formatTimeOfDay(params) {
            return formatTimeOfDayFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof formatTimeOfDayFunction
                >[0],
            );
        },

        formatTimeZoneName(params) {
            return formatTimeZoneNameFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof formatTimeZoneNameFunction
                >[0],
            );
        },

        formatDateWithStyle(params) {
            return formatDateWithStyleFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof formatDateWithStyleFunction
                >[0],
            );
        },

        formatUTCOffset(params) {
            return formatUTCOffsetFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof formatUTCOffsetFunction
                >[0],
            );
        },

        formatRelativeCalendarDay(params) {
            return formatRelativeCalendarDayFunction(
                applyDateTimeConfig({
                    config: frozen,
                    params,
                    extras: {
                        style: true,
                    },
                }) as Parameters<typeof formatRelativeCalendarDayFunction>[0],
            );
        },

        formatRelativeTime(params) {
            return formatRelativeTimeFunction(
                applyDateTimeConfig({
                    config: frozen,
                    params,
                    extras: {
                        style: true,
                    },
                }) as Parameters<typeof formatRelativeTimeFunction>[0],
            );
        },

        getRelativeTimeParts(params) {
            return getRelativeTimePartsFunction(
                applyDateTimeConfig({
                    config: frozen,
                    params,
                    extras: {
                        style: true,
                    },
                }) as Parameters<typeof getRelativeTimePartsFunction>[0],
            );
        },

        formatDuration(params) {
            return formatDurationFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof formatDurationFunction
                >[0],
            );
        },

        formatDurationAsClock(params) {
            return formatDurationAsClockFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof formatDurationAsClockFunction
                >[0],
            );
        },

        formatDurationCompact(params) {
            return formatDurationCompactFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof formatDurationCompactFunction
                >[0],
            );
        },

        formatISODuration: formatISODurationFunction,

        isValidDuration: isValidDurationFunction,

        parseDurationText: parseDurationTextFunction,

        parseISODuration: parseISODurationFunction,

        formatHTTPDate: formatHTTPDateFunction,

        parseHTTPDate: parseHTTPDateFunction,

        toExcelSerialDate(params) {
            return toExcelSerialDateFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof toExcelSerialDateFunction
                >[0],
            );
        },

        fromExcelSerialDate(params) {
            return fromExcelSerialDateFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof fromExcelSerialDateFunction
                >[0],
            );
        },

        fromTemporal: fromTemporalFunction,

        formatRFC2822Date(params) {
            return formatRFC2822DateFunction(
                applyDateTimeConfig({ config: frozen, params }) as Parameters<
                    typeof formatRFC2822DateFunction
                >[0],
            );
        },

        parseRFC2822Date: parseRFC2822DateFunction,
    };
}
