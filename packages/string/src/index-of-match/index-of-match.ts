import type { LocaleArgumentType } from "../utils/locale.util.js";
import {
    readBoolean,
    readInteger,
    readRequiredString,
} from "../utils/assertions.util.js";
import { getCollator } from "../utils/intl-cache.util.js";
import { readLocale } from "../utils/locale.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import { readUnit, splitIntoUnits } from "../utils/units.util.js";
import type { IndexOfMatchOptionsType } from "./index-of-match.type.js";

/**
 * Returns the unit index of the first `search`, or -1 when it is missing.
 *
 * An empty `search` matches at the clamped `fromIndex` and is not treated
 * as missing. A negative `fromIndex` is clamped to 0, like
 * `String.prototype.indexOf`. A non-string `value` returns `undefined`,
 * not -1. The input is not changed.
 *
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `fromIndex` is not an integer, `unit` is unknown, or `locale` is empty.
 */
export function indexOfMatch(
    options: IndexOfMatchOptionsType,
): number | undefined {
    return findIndex({ options, last: false, functionName: "indexOfMatch" });
}

/**
 * Shared index search for the first or last match.
 *
 * @param last - When true, return the last match at or before `fromIndex`.
 * @returns The unit index, -1, or `undefined`.
 */
export function findIndex({
    options,
    last,
    functionName,
}: {
    options: unknown;
    last: boolean;
    functionName: string;
}): number | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            search: readRequiredString({
                name: "search",
                value: record.search,
                functionName,
            }),
            fromIndex: Object.hasOwn(record, "fromIndex")
                ? readInteger({
                      name: "fromIndex",
                      value: record.fromIndex,
                      minimum: Number.MIN_SAFE_INTEGER,
                      maximum: Number.MAX_SAFE_INTEGER,
                      functionName,
                  })
                : undefined,
            unit: readUnit({ value: record.unit, functionName }),
            ignoreCase: readBoolean({
                name: "ignoreCase",
                value: record.ignoreCase,
                fallback: false,
                functionName,
            }),
            locale: readLocale({ value: record.locale, functionName }),
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return undefined;
    }

    const units = splitIntoUnits({
        value: resolved.record.value,
        unit: resolved.options.unit,
        locale: resolved.options.locale,
    });
    const searchUnits = splitIntoUnits({
        value: resolved.options.search,
        unit: resolved.options.unit,
        locale: resolved.options.locale,
    });
    const fromIndex =
        resolved.options.fromIndex === undefined
            ? last
                ? units.length
                : 0
            : clampSearchIndex({
                  index: resolved.options.fromIndex,
                  length: units.length,
              });
    if (searchUnits.length === 0) return fromIndex;

    const lastStart = units.length - searchUnits.length;
    if (!last) {
        for (let index = fromIndex; index <= lastStart; index += 1) {
            if (
                windowMatches({
                    units,
                    index,
                    searchUnits,
                    ignoreCase: resolved.options.ignoreCase,
                    locale: resolved.options.locale,
                })
            ) {
                return index;
            }
        }

        return -1;
    }

    const upper = Math.min(fromIndex, lastStart);
    let found = -1;
    for (let index = 0; index <= upper; index += 1) {
        if (
            windowMatches({
                units,
                index,
                searchUnits,
                ignoreCase: resolved.options.ignoreCase,
                locale: resolved.options.locale,
            })
        ) {
            found = index;
        }
    }

    return found;
}

/**
 * Clamps `index` into `0` through `length`.
 *
 * Negative indexes become 0. They do not count from the end.
 */
function clampSearchIndex({
    index,
    length,
}: {
    index: number;
    length: number;
}): number {
    if (index < 0) return 0;
    if (index > length) return length;

    return index;
}

/**
 * Whether the units at `index` match `searchUnits`.
 *
 * Case-insensitive comparison uses a collator with sensitivity `"accent"`,
 * so accents still matter. The windows stay the same number of units.
 *
 * @param ignoreCase - When true, ignore case and keep accents.
 * @param locale - Locale for the collator.
 */
function windowMatches({
    units,
    index,
    searchUnits,
    ignoreCase,
    locale,
}: {
    units: readonly string[];
    index: number;
    searchUnits: readonly string[];
    ignoreCase: boolean;
    locale: LocaleArgumentType | undefined;
}): boolean {
    const candidate = units.slice(index, index + searchUnits.length).join("");
    const search = searchUnits.join("");
    if (!ignoreCase) return candidate === search;

    return (
        getCollator({ locale, sensitivity: "accent", numeric: false }).compare(
            candidate,
            search,
        ) === 0
    );
}
