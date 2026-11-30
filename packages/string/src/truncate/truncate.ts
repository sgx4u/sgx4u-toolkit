import {
    readEnum,
    readInteger,
    readOptionalString,
} from "../utils/assertions.util.js";
import { formatExpectedError } from "@sgx4u/internal";

import { readOptionsCall } from "../utils/read-call.util.js";
import { trimToSeparator, truncateUnits } from "../utils/shape.util.js";
import { readUnit, splitIntoUnits } from "../utils/units.util.js";
import type { TruncateOptionsType } from "./truncate.type.js";

const locations = ["end", "start", "middle"] as const;

/**
 * Shortens `value` to `maximumLength` units and adds an omission.
 *
 * The cut is always on a unit boundary. When `separator` is set and
 * `location` is `"end"`, the kept text is trimmed back to the last
 * separator. If the omission is longer than `maximumLength`, a unit-sliced
 * omission is returned. The default omission is the ellipsis character.
 * The input is not changed.
 *
 * @returns The shortened string, or `undefined` when `value` is not a string.
 * @throws {@link RangeError} When `maximumLength` is negative or not an integer, or `location` or `unit` is unknown.
 * @throws {@link TypeError} When `separator` is neither a string nor a `RegExp`.
 */
export function truncate(options: TruncateOptionsType): string | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            maximumLength: readInteger({
                name: "maximumLength",
                value: record.maximumLength,
                minimum: 0,
                maximum: undefined,
                functionName: "truncate",
            }),
            omission:
                readOptionalString({
                    name: "omission",
                    value: record.omission,
                    functionName: "truncate",
                }) ?? "\u2026",
            location: readEnum({
                name: "location",
                value: record.location,
                allowed: locations,
                fallback: "end",
                functionName: "truncate",
            }),
            unit: readUnit({ value: record.unit, functionName: "truncate" }),
            separator: readSeparator(record.separator),
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return undefined;
    }

    const value = resolved.record.value;
    const units = splitIntoUnits({ value, unit: resolved.options.unit });
    const omission = splitIntoUnits({
        value: resolved.options.omission,
        unit: resolved.options.unit,
    });
    if (
        resolved.options.location === "end" &&
        resolved.options.separator !== undefined &&
        units.length > resolved.options.maximumLength &&
        omission.length < resolved.options.maximumLength
    ) {
        const contentLength = resolved.options.maximumLength - omission.length;
        const trimmed = trimToSeparator({
            text: units.slice(0, contentLength).join(""),
            separator: resolved.options.separator,
        });

        return trimmed + omission.join("");
    }

    return truncateUnits({
        units,
        maximumLength: resolved.options.maximumLength,
        omission,
        location: resolved.options.location,
    });
}

/**
 * Reads an optional separator.
 *
 * @returns The separator, or `undefined` when it was omitted.
 * @throws {@link TypeError} When `value` is neither a string nor a `RegExp`.
 */
function readSeparator(value: unknown): string | RegExp | undefined {
    if (value === undefined) return undefined;
    if (typeof value === "string" || value instanceof RegExp) return value;

    throw new TypeError(
        formatExpectedError(
            "truncate",
            "separator",
            "a string or a regular expression",
            value,
        ),
    );
}
