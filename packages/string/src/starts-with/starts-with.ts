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
import type { StartsWithOptionsType } from "./starts-with.type.js";

/**
 * Reports whether `value` starts with `search` at `position`.
 *
 * `position` counts `unit`s from the start. A negative position is clamped
 * to 0, like `String.prototype.startsWith`. An empty `search` matches.
 * The comparison does not split a unit, so a search that is only part of
 * a grapheme does not match when `unit` is `"grapheme"`. Case-insensitive
 * comparison uses sensitivity `"accent"`: case is ignored and accents
 * still matter. A non-string `value` returns `false`. The input is not changed.
 *
 * @throws {@link RangeError} When `position` is not an integer or `unit` is unknown.
 * @throws {@link TypeError} When `search` is not a string.
 */
export function startsWith(options: StartsWithOptionsType): boolean {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            search: readRequiredString({
                name: "search",
                value: record.search,
                functionName: "startsWith",
            }),
            position: readInteger({
                name: "position",
                value: record.position,
                minimum: Number.MIN_SAFE_INTEGER,
                maximum: Number.MAX_SAFE_INTEGER,
                fallback: 0,
                functionName: "startsWith",
            }),
            unit: readUnit({ value: record.unit, functionName: "startsWith" }),
            ignoreCase: readBoolean({
                name: "ignoreCase",
                value: record.ignoreCase,
                fallback: false,
                functionName: "startsWith",
            }),
            locale: readLocale({
                value: record.locale,
                functionName: "startsWith",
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
    const start = clampSearchIndex({
        index: resolved.options.position,
        length: units.length,
    });
    if (searchUnits.length === 0) return true;
    if (start + searchUnits.length > units.length) return false;

    return windowMatches({
        units,
        index: start,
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
