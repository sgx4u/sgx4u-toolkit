import type { StringUnitType } from "../types/string-unit.type.js";
import { readEnum } from "./assertions.util.js";
import { getSegmenter } from "./intl-cache.util.js";
import { readLocale, type LocaleArgumentType } from "./locale.util.js";

const stringUnits = ["grapheme", "codePoint", "codeUnit"] as const;

/**
 * Reads a `unit` option.
 *
 * @param fallback - Unit used when `value` is omitted.
 * @throws {@link RangeError} When `value` is a string and is not a known unit.
 * @throws {@link TypeError} When `value` is present and is not a string.
 */
export function readUnit({
    value,
    fallback = "grapheme",
    functionName,
    parameterPath = "unit",
}: {
    value: unknown;
    fallback?: StringUnitType | undefined;
    functionName: string;
    parameterPath?: string | undefined;
}): StringUnitType {
    return readEnum({
        name: parameterPath,
        value,
        allowed: stringUnits,
        fallback,
        functionName,
    });
}

/**
 * Splits `value` into the chosen unit.
 *
 * The result is a new array. `value` is not changed. Graphemes come from
 * `Intl.Segmenter` and keep family emoji, flags, and combining marks together.
 * `locale` is ignored for code points and code units.
 */
export function splitIntoUnits({
    value,
    unit,
    locale,
}: {
    value: string;
    unit: StringUnitType;
    locale?: LocaleArgumentType | undefined;
}): string[] {
    if (unit === "codeUnit") {
        const units: string[] = [];
        for (let index = 0; index < value.length; index += 1) {
            units.push(value.charAt(index));
        }

        return units;
    }

    if (unit === "codePoint") return Array.from(value);

    const units: string[] = [];
    for (const segment of getSegmenter({
        granularity: "grapheme",
        locale,
    }).segment(value)) {
        units.push(segment.segment);
    }

    return units;
}

/**
 * Resolves a possibly negative index the way `String.prototype.slice` does.
 *
 * @param index - Negative counts from the end.
 * @returns An index from 0 through `length`.
 */
export function clampIndex({
    index,
    length,
}: {
    index: number;
    length: number;
}): number {
    const resolved = index < 0 ? length + index : index;
    if (resolved < 0) return 0;
    if (resolved > length) return length;

    return resolved;
}

/**
 * Slices units the way `String.prototype.slice` slices code units.
 *
 * @param units - Units from `splitIntoUnits`.
 * @param start - Negative counts from the end.
 * @param end - Exclusive end index. Omit to keep the tail.
 * @returns The joined slice. It may be empty.
 */
export function sliceUnits({
    units,
    start,
    end,
}: {
    units: readonly string[];
    start: number;
    end?: number | undefined;
}): string {
    const startIndex = clampIndex({ index: start, length: units.length });
    const endIndex =
        end === undefined
            ? units.length
            : clampIndex({ index: end, length: units.length });
    if (endIndex <= startIndex) return "";

    return units.slice(startIndex, endIndex).join("");
}

/**
 * Reads `locale` from an options record when the key is present.
 *
 * @returns The locale, or `undefined` when the key was omitted.
 */
export function readLocaleOption({
    record,
    functionName,
    parameterPath = "locale",
}: {
    record: Record<string, unknown>;
    functionName: string;
    parameterPath?: string | undefined;
}): LocaleArgumentType | undefined {
    if (!Object.hasOwn(record, "locale")) return undefined;

    return readLocale({
        value: record.locale,
        functionName,
        parameterPath,
    });
}
