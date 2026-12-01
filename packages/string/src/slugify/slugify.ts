import { stripDiacritics } from "../utils/diacritics.util.js";
import {
    readBoolean,
    readInteger,
    readOptionalString,
} from "../utils/assertions.util.js";
import { formatExpectedError } from "@sgx4u/internal";

import { readStringCall } from "../utils/read-call.util.js";
import { splitIntoUnits } from "../utils/units.util.js";
import type { SlugifyOptionsType } from "./slugify.type.js";

const letterOrDigitExpression = /[\p{L}\p{Nd}]/u;

/** Settings after defaults and checks have been applied. */
type SlugifySettingsType = {
    /** Separator between letter and digit runs. */
    separator: string;
    lowerCase: boolean;
    /** Grapheme cap, or `undefined` when the slug is not shortened. */
    maximumLength: number | undefined;
};

/**
 * Builds a slug from letters and digits.
 *
 * Diacritics are removed first. When `lowerCase` is true, the English
 * locale supplies the lowercase form. Each run of characters that are not
 * Unicode letters or decimal digits becomes one `separator`. Separators at
 * either end are omitted. Hindi and CJK letters stay; they are not
 * rewritten to ASCII. The input is not changed.
 *
 * @param value - Text to turn into a slug.
 * @returns The slug. An empty string stays empty.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `separator` is empty, or `maximumLength` is negative or not an integer.
 * @example
 * slugify("Café au lait"); // "cafe-au-lait"
 */
export function slugify(value: string): string;
/**
 * @returns The slug, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `separator` is empty, or `maximumLength` is negative or not an integer.
 */
export function slugify(options: SlugifyOptionsType): string | undefined;
/** @returns The slug, or `undefined` when the text is not a string. */
export function slugify(valueOrOptions: unknown): string | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: readSlugifyOptions,
    });
    if (resolved === undefined) return undefined;

    return buildSlug({ value: resolved.value, settings: resolved.options });
}

/**
 * Reads slug options from a flat record.
 *
 * @param record - The options object, or an empty object for a bare string.
 */
function readSlugifyOptions(
    record: Record<string, unknown>,
): SlugifySettingsType {
    const separator =
        readOptionalString({
            name: "separator",
            value: record.separator,
            functionName: "slugify",
        }) ?? "-";
    if (separator.length === 0) {
        throw new RangeError(
            formatExpectedError(
                "slugify",
                "separator",
                "a non-empty string",
                separator,
            ),
        );
    }

    return {
        separator,
        lowerCase: readBoolean({
            name: "lowerCase",
            value: record.lowerCase,
            fallback: true,
            functionName: "slugify",
        }),
        maximumLength: readOptionalMaximumLength(record.maximumLength),
    };
}

/** @returns The cap, or `undefined` when it was omitted. */
function readOptionalMaximumLength(value: unknown): number | undefined {
    if (value === undefined) return undefined;

    return readInteger({
        name: "maximumLength",
        value,
        minimum: 0,
        maximum: undefined,
        functionName: "slugify",
    });
}

/** @returns The slug. */
function buildSlug({
    value,
    settings,
}: {
    value: string;
    settings: SlugifySettingsType;
}): string {
    const stripped = stripDiacritics(value);
    const cased = settings.lowerCase
        ? stripped.toLocaleLowerCase("en")
        : stripped;
    let slug = joinLetterRuns({ value: cased, separator: settings.separator });
    if (settings.maximumLength !== undefined) {
        slug = trimTrailingSeparator({
            value: sliceGraphemes({
                value: slug,
                maximumLength: settings.maximumLength,
            }),
            separator: settings.separator,
        });
    }

    return slug;
}

/**
 * Joins letter and digit runs with `separator`, without ends.
 *
 * @param value - Text that has already been stripped and cased.
 */
function joinLetterRuns({
    value,
    separator,
}: {
    value: string;
    separator: string;
}): string {
    let slug = "";
    let pendingSeparator = false;
    let started = false;
    for (const character of value) {
        if (letterOrDigitExpression.test(character)) {
            if (pendingSeparator && started) {
                slug += separator;
            }
            pendingSeparator = false;
            started = true;
            slug += character;
            continue;
        }
        pendingSeparator = true;
    }

    return slug;
}

/**
 * @param maximumLength - How many graphemes to keep.
 * @returns The leading slice. A short slug is returned unchanged.
 */
function sliceGraphemes({
    value,
    maximumLength,
}: {
    value: string;
    maximumLength: number;
}): string {
    const graphemes = splitIntoUnits({ value, unit: "grapheme" });
    if (graphemes.length <= maximumLength) return value;

    return graphemes.slice(0, maximumLength).join("");
}

/**
 * @param separator - The separator to remove from the end.
 * @returns `value` without trailing separators.
 */
function trimTrailingSeparator({
    value,
    separator,
}: {
    value: string;
    separator: string;
}): string {
    let trimmed = value;
    while (separator.length > 0 && trimmed.endsWith(separator)) {
        trimmed = trimmed.slice(0, -separator.length);
    }

    return trimmed;
}
