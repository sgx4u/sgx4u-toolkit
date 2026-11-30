import { readBoolean } from "../utils/assertions.util.js";
import { measureDisplayWidth } from "../utils/display-width.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import type { GetDisplayWidthOptionsType } from "./get-display-width.type.js";

/**
 * Returns the monospaced columns `value` occupies.
 *
 * East Asian wide and fullwidth characters are 2. Ambiguous characters are
 * 1. Emoji graphemes, including ZWJ sequences and flags, are 2. Combining
 * marks and controls, including tab, are 0. ANSI escapes are ignored unless
 * `countAnsiEscapeCodes` is true, in which case each of their code units
 * counts as 1. The input is not changed.
 *
 * @returns The column count, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When `countAnsiEscapeCodes` is not a boolean.
 * @example
 * getDisplayWidth({ value: "あ" }); // 2
 */
export function getDisplayWidth(
    options: GetDisplayWidthOptionsType,
): number | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            countAnsiEscapeCodes: readBoolean({
                name: "countAnsiEscapeCodes",
                value: record.countAnsiEscapeCodes,
                fallback: false,
                functionName: "getDisplayWidth",
            }),
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return undefined;
    }

    return measureDisplayWidth({
        value: resolved.record.value,
        countAnsiEscapeCodes: resolved.options.countAnsiEscapeCodes,
    });
}
