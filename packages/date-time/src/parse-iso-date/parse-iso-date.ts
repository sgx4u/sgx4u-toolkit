import { typeError } from "../utils/error.util.js";
import {
    instantFromWallTime,
    resolveTimeZone,
} from "../utils/time-zone.util.js";
import { parseCalendarText } from "../utils/iso.util.js";
import type { ParseISODateArgumentsType } from "./parse-iso-date.type.js";

/**
 * Parses `YYYY-MM-DD` as midnight in a time zone.
 *
 * An impossible day, such as February 30, returns `undefined`. The
 * function does not throw for text that does not match.
 *
 * @returns A new `Date`, or `undefined` when the text is not a real calendar date.
 * @throws {@link TypeError} When `value` is not a string.
 * @throws {@link RangeError} When `timeZone` is not usable.
 * @example
 * parseISODate({ value: "2026-11-26", timeZone: "Asia/Kolkata" })?.toISOString(); // "2026-11-25T18:30:00.000Z"
 */
export function parseISODate({
    value,
    timeZone,
}: ParseISODateArgumentsType): Date | undefined {
    if (typeof value !== "string") {
        throw typeError({
            functionName: "parseISODate",
            argumentName: "value",
            requirement: "a string",
            value,
        });
    }

    const calendar = parseCalendarText(value);
    if (calendar === undefined) return undefined;

    return new Date(
        instantFromWallTime({
            functionName: "parseISODate",
            parts: {
                ...calendar,
                hour: 0,
                minute: 0,
                second: 0,
                millisecond: 0,
            },
            timeZone: resolveTimeZone({
                functionName: "parseISODate",
                timeZone,
            }),
            disambiguation: "compatible",
        }),
    );
}
