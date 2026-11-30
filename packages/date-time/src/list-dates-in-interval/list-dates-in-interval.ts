import type { TimeUnitType } from "../types/time.type.js";
import {
    addDurationToInstant,
    startOfInstant,
} from "../utils/arithmetic.util.js";
import { readDuration } from "../utils/duration.util.js";
import { rangeError } from "../utils/error.util.js";
import { readInterval } from "../utils/interval.util.js";
import {
    resolveTimeZone,
    resolveWeekStartsOn,
} from "../utils/time-zone.util.js";
import { assertTimeUnit } from "../utils/unit.util.js";
import type { ListDatesInIntervalArgumentsType } from "./list-dates-in-interval.type.js";

const maximumResultCount = 100_000;

const oneUnit: Readonly<Record<TimeUnitType, Record<string, number>>> = {
    year: { years: 1 },
    quarter: { months: 3 },
    month: { months: 1 },
    week: { weeks: 1 },
    day: { days: 1 },
    hour: { hours: 1 },
    minute: { minutes: 1 },
    second: { seconds: 1 },
    millisecond: { milliseconds: 1 },
};

/**
 * Lists the dates inside an interval.
 *
 * The start is included and the end is excluded. With `alignToUnit`, the
 * first date is the first unit start at or after `start`.
 *
 * @returns A new array of dates, or `undefined` when `step` is not usable or a step does not advance time.
 * @throws {@link RangeError} When the result would exceed 100000 dates, `alignToUnit` is unknown, or `weekStartsOn` or `timeZone` is invalid.
 * @example
 * listDatesInInterval({ start: new Date("2026-01-01T00:00:00Z"), end: new Date("2026-01-03T00:00:00Z"), timeZone: "UTC" })?.length; // 2
 */
export function listDatesInInterval({
    start,
    end,
    step: stepInput,
    timeZone,
    weekStartsOn,
    alignToUnit,
}: ListDatesInIntervalArgumentsType): Date[] | undefined {
    const checked = readInterval({
        functionName: "listDatesInInterval",
        value: { start, end },
    });
    const step = readDuration(stepInput ?? { days: 1 });
    if (step === undefined) return undefined;

    const zone = resolveTimeZone({
        functionName: "listDatesInInterval",
        timeZone,
    });
    const weekStart = resolveWeekStartsOn({
        weekStartsOn: weekStartsOn,
        functionName: "listDatesInInterval",
    });
    let cursor = checked.start.getTime();
    if (alignToUnit !== undefined) {
        const unit = assertTimeUnit({
            functionName: "listDatesInInterval",
            value: alignToUnit,
            argumentName: "alignToUnit",
        });
        cursor = firstUnitStartAtOrAfter({
            epochMilliseconds: cursor,
            unit,
            timeZone: zone,
            weekStartsOn: weekStart,
        });
    }

    const intervalEnd = checked.end.getTime();
    const dates: Date[] = [];
    while (cursor < intervalEnd) {
        dates.push(new Date(cursor));
        if (dates.length > maximumResultCount) {
            throw rangeError({
                functionName: "listDatesInInterval",
                argumentName: "interval",
                requirement: "at most 100000 dates",
                value: {
                    start,
                    end,
                },
            });
        }

        const next = Math.trunc(
            addDurationToInstant({
                functionName: "listDatesInInterval",
                epochMilliseconds: cursor,
                duration: step,
                timeZone: zone,
                disambiguation: "compatible",
                overflow: "constrain",
            }),
        );
        if (next <= cursor) {
            throw rangeError({
                functionName: "listDatesInInterval",
                argumentName: "step",
                requirement: "a duration that moves time forward",
                value: step,
            });
        }
        cursor = next;
    }

    return dates;
}

/**
 * @param weekStartsOn - ISO weekday that starts a week.
 * @returns The first unit start that is not before the instant.
 */
function firstUnitStartAtOrAfter({
    epochMilliseconds,
    unit,
    timeZone,
    weekStartsOn,
}: {
    epochMilliseconds: number;
    unit: TimeUnitType;
    timeZone: string;
    weekStartsOn: ReturnType<typeof resolveWeekStartsOn>;
}): number {
    const aligned = startOfInstant({
        functionName: "listDatesInInterval",
        epochMilliseconds,
        unit,
        timeZone,
        weekStartsOn,
    });
    if (aligned >= epochMilliseconds) return aligned;

    return Math.trunc(
        addDurationToInstant({
            functionName: "listDatesInInterval",
            epochMilliseconds: aligned,
            duration: oneUnit[unit],
            timeZone,
            disambiguation: "compatible",
            overflow: "constrain",
        }),
    );
}
