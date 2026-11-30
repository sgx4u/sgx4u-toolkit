import {
    readBoolean,
    readInteger,
    readOptionalString,
} from "../utils/assertions.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import { splitIntoUnits } from "../utils/units.util.js";
import type { GetExcerptOptionsType } from "./get-excerpt.type.js";

export type { GetExcerptOptionsType } from "./get-excerpt.type.js";

/** Excerpt options after defaults are applied. */
type ExcerptOptionsType = {
    /** Maximum graphemes, including the omission. */
    maximumLength: number;
    /** Whether to retreat to a word boundary. */
    breakOnWord: boolean;
    /** Text appended when the value is shortened. */
    omission: string;
};

/**
 * Shortens `value` at the end and appends an omission.
 *
 * Length is counted in graphemes. The default maximum is 140 and the
 * default omission is `…`. When `breakOnWord` is true and the cut would
 * land inside a word, the cut moves back to the previous whitespace.
 * A value that already fits is returned unchanged, with no omission. A
 * non-string returns `undefined`. The input is not changed.
 *
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `maximumLength` is not an integer of at least 1.
 */
export function getExcerpt(value: string): string | undefined;
/** @returns The excerpt, or `undefined` when `value` is not a string. */
export function getExcerpt(options: GetExcerptOptionsType): string | undefined;
/** @returns The excerpt, or `undefined` when `value` is not a string. */
export function getExcerpt(valueOrOptions: unknown): string | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: readExcerptOptions,
    });
    if (resolved === undefined) return undefined;

    return excerptText({ value: resolved.value, options: resolved.options });
}

/**
 * Reads excerpt options and applies the defaults.
 *
 * @param record - The flat options object, or an empty object for a bare string.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `maximumLength` is not an integer of at least 1.
 */
function readExcerptOptions(
    record: Record<string, unknown>,
): ExcerptOptionsType {
    const omission = readOptionalString({
        name: "omission",
        value: record.omission,
        functionName: "getExcerpt",
    });

    return {
        maximumLength: readInteger({
            name: "maximumLength",
            value: record.maximumLength,
            minimum: 1,
            maximum: undefined,
            fallback: 140,
            functionName: "getExcerpt",
        }),
        breakOnWord: readBoolean({
            name: "breakOnWord",
            value: record.breakOnWord,
            fallback: true,
            functionName: "getExcerpt",
        }),
        omission: omission ?? "\u2026",
    };
}

/**
 * Cuts `value` to `options.maximumLength` graphemes.
 *
 * @param options - Length, word breaking, and omission.
 */
function excerptText({
    value,
    options,
}: {
    value: string;
    options: ExcerptOptionsType;
}): string {
    const units = splitIntoUnits({ value, unit: "grapheme" });
    if (units.length <= options.maximumLength) return value;

    const omissionUnits = splitIntoUnits({
        value: options.omission,
        unit: "grapheme",
    });
    const budget = options.maximumLength - omissionUnits.length;
    if (budget <= 0) {
        return omissionUnits.slice(0, options.maximumLength).join("");
    }

    let cut = units.slice(0, budget).join("");
    const next = units[budget] as string;
    const endsInsideWord =
        next.length > 0 && !/\s/u.test(next) && !/\s/u.test(cut.slice(-1));
    if (options.breakOnWord && endsInsideWord) {
        const boundary = cut.search(/\s+\S*$/u);
        if (boundary > 0) {
            cut = cut.slice(0, boundary).replace(/\s+$/u, "");
        }
    } else if (options.breakOnWord) {
        cut = cut.replace(/\s+$/u, "");
    }

    return cut + options.omission;
}
