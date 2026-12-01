import type { CalendarDateType } from "../types/time.type.js";
import { assertIntegerInRange } from "./assert.util.js";
import { rangeError, typeError } from "./error.util.js";

/** Which calendar year labels a fiscal year. */
export type FiscalYearLabelType = "start-year" | "end-year";

/** A checked fiscal-year configuration. */
export type FiscalSettingsType = {
    startMonth: number;
    label: FiscalYearLabelType;
};

/**
 * @throws {@link TypeError} When the options or the start month are missing.
 * @throws {@link RangeError} When the start month is outside 1 through 12.
 */
export function readFiscalSettings({
    options,
    functionName,
    pathPrefix = "",
}: {
    options:
        | {
              fiscalYearStartMonth?: number;
              fiscalYearLabel?: FiscalYearLabelType;
          }
        | undefined;
    functionName: string;
    pathPrefix?: string | undefined;
}): FiscalSettingsType {
    const prefix = pathPrefix;
    if (options === undefined || options === null) {
        throw typeError({
            functionName,

            argumentName: prefix + "options",
            requirement: "an object with fiscalYearStartMonth",
            value: options,
        });
    }

    if (options.fiscalYearStartMonth === undefined) {
        throw typeError({
            functionName,

            argumentName: prefix + "fiscalYearStartMonth",
            requirement: "a month from 1 to 12",
            value: undefined,
        });
    }

    const label = options.fiscalYearLabel ?? "end-year";
    if (label !== "start-year" && label !== "end-year") {
        throw rangeError({
            functionName,

            argumentName: prefix + "fiscalYearLabel",
            requirement: `"start-year" or "end-year"`,
            value: label,
        });
    }

    return {
        startMonth: assertIntegerInRange({
            functionName,
            value: options.fiscalYearStartMonth,
            argumentName: prefix + "fiscalYearStartMonth",
            minimum: 1,
            maximum: 12,
        }),
        label,
    };
}

/**
 * The fiscal year label for a calendar date.
 *
 * A start month of January makes the fiscal year the calendar year.
 * With April and `"end-year"`, April 2026 through March 2027 is 2027.
 */
export function fiscalYearOf({
    date,
    settings,
}: {
    date: CalendarDateType;
    settings: FiscalSettingsType;
}): number {
    if (settings.startMonth === 1) return date.year;

    const started = date.month >= settings.startMonth;
    if (settings.label === "end-year") {
        return started ? date.year + 1 : date.year;
    }

    return started ? date.year : date.year - 1;
}

/**
 * The fiscal quarter, from 1 through 4.
 *
 * @param settings - The fiscal start month. The label does not change the quarter.
 */
export function fiscalQuarterOf({
    date,
    settings,
}: {
    date: CalendarDateType;
    settings: FiscalSettingsType;
}): 1 | 2 | 3 | 4 {
    const monthsFromStart = (date.month - settings.startMonth + 12) % 12;
    return (Math.floor(monthsFromStart / 3) + 1) as 1 | 2 | 3 | 4;
}

/**
 * The calendar year in which a labeled fiscal year starts.
 *
 * @param fiscalYear - The label returned by `fiscalYearOf`.
 */
export function fiscalStartCalendarYear({
    fiscalYear,
    settings,
}: {
    fiscalYear: number;
    settings: FiscalSettingsType;
}): number {
    if (settings.startMonth === 1) return fiscalYear;
    if (settings.label === "end-year") return fiscalYear - 1;

    return fiscalYear;
}
