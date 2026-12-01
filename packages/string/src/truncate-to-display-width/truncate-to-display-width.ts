import {
    readEnum,
    readInteger,
    readOptionalString,
} from "../utils/assertions.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import { truncateByWidth } from "../utils/shape.util.js";
import type { TruncateToDisplayWidthOptionsType } from "./truncate-to-display-width.type.js";

const locations = ["end", "start", "middle"] as const;

/**
 * Shortens `value` so its display width is at most `maximumWidth`.
 *
 * Width follows `getDisplayWidth`. A grapheme is never split. A grapheme
 * wider than the budget is left off the result. The default omission is
 * the ellipsis. The input is not changed.
 *
 * @returns The shortened string, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `maximumWidth` is negative or `location` is unknown.
 */
export function truncateToDisplayWidth(
    options: TruncateToDisplayWidthOptionsType,
): string | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            maximumWidth: readInteger({
                name: "maximumWidth",
                value: record.maximumWidth,
                minimum: 0,
                maximum: undefined,
                functionName: "truncateToDisplayWidth",
            }),
            omission:
                readOptionalString({
                    name: "omission",
                    value: record.omission,
                    functionName: "truncateToDisplayWidth",
                }) ?? "\u2026",
            location: readEnum({
                name: "location",
                value: record.location,
                allowed: locations,
                fallback: "end",
                functionName: "truncateToDisplayWidth",
            }),
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return undefined;
    }

    return truncateByWidth({
        value: resolved.record.value,
        maximumWidth: resolved.options.maximumWidth,
        omission: resolved.options.omission,
        location: resolved.options.location,
    });
}
