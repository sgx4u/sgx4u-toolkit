import { readBoolean } from "../utils/assertions.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import type { SplitLinesOptionsType } from "./split-lines.type.js";

/**
 * Splits `value` on `\n`, `\r\n`, and `\r`.
 *
 * The separators are not kept. The result is a new array. The input is not changed.
 *
 * @returns The lines, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When `omitEmpty` is not a boolean.
 */
export function splitLines(value: string): string[] | undefined;
/** @param options - `value` and `omitEmpty`. */
export function splitLines(
    options: SplitLinesOptionsType,
): string[] | undefined;
/** @param valueOrOptions - A string, or `value` plus `omitEmpty`. */
export function splitLines(valueOrOptions: unknown): string[] | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            omitEmpty: readBoolean({
                name: "omitEmpty",
                value: record.omitEmpty,
                fallback: false,
                functionName: "splitLines",
            }),
        }),
    });
    if (resolved === undefined) return undefined;

    const lines = resolved.value.split(/\r\n|\n|\r/u);
    return resolved.options.omitEmpty
        ? lines.filter((line) => line.length > 0)
        : lines;
}
