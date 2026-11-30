import { splitLines } from "../split-lines/split-lines.js";
import type { SplitLinesOptionsType } from "../split-lines/split-lines.type.js";

/**
 * Counts lines with the same split as `splitLines`.
 *
 * The input is not changed.
 *
 * @returns The line count, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When `omitEmpty` is not a boolean.
 */
export function countLines(value: string): number | undefined;
/** @param options - `value` and `omitEmpty`. */
export function countLines(options: SplitLinesOptionsType): number | undefined;
/** @param valueOrOptions - A string, or `value` plus `omitEmpty`. */
export function countLines(valueOrOptions: unknown): number | undefined {
    const lines = splitLines(valueOrOptions as string);
    return lines === undefined ? undefined : lines.length;
}
