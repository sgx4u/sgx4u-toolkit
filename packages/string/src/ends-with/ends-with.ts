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
import type { EndsWithOptionsType } from "./ends-with.type.js";

/**
 * Reports whether `value` ends with `search` at `position`.
 *
 * `position` is the end index in `unit`, like `String.prototype.endsWith`.
 * Omit it to use the full length. A negative position is clamped to 0.
 * An empty `search` matches. The comparison does not split a unit.
 * Case-insensitive comparison uses sensitivity `"accent"`. A non-string
 * `value` returns `false`. The input is not changed.
 *
 * @throws {@link RangeError} When `position` is not an integer or `unit` is unknown.
 * @throws {@link TypeError} When `search` is not a string.
 */
export function endsWith(options: EndsWithOptionsType): boolean {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            search: readRequiredString({
                name: "search",
                value: record.search,
                functionName: "endsWith",
            }),
            position:
                record.position === undefined
                    ? undefined
                    : readInteger({
                          name: "position",
                          value: record.position,
                          minimum: Number.MIN_SAFE_INTEGER,
                          maximum: Number.MAX_SAFE_INTEGER,
                          functionName: "endsWith",
                      }),
            unit: readUnit({ value: record.unit, functionName: "endsWith" }),
            ignoreCase: readBoolean({
                name: "ignoreCase",
                value: record.ignoreCase,
                fallback: false,
                functionName: "endsWith",
            }),
            locale: readLocale({
                value: record.locale,
                functionName: "endsWith",
            }),
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return false;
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
    const end =
        resolved.options.position === undefined
            ? units.length
            : clampSearchIndex({
                  index: resolved.options.position,
                  length: units.length,
              });
    if (searchUnits.length === 0) return true;
    if (searchUnits.length > end) return false;

    return windowMatches({
        units,
        index: end - searchUnits.length,
        searchUnits,
        ignoreCase: resolved.options.ignoreCase,
        locale: resolved.options.locale,
    });
}

/** Clamps `index` into `0` through `length`. */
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
