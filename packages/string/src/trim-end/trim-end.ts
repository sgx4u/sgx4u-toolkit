import { readTrimCall, trimUnits } from "../utils/trim.util.js";
import type { TrimOptionsType } from "../trim/trim.type.js";

/**
 * Trims graphemes from the end of `value`.
 *
 * With no `characters`, Unicode whitespace is removed. The input is not changed.
 *
 * @returns The trimmed string, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When `characters` is present and is not a string.
 */
export function trimEnd(value: string): string | undefined;
/** @returns The trimmed string, or `undefined` when `value` is not a string. */
export function trimEnd(options: TrimOptionsType): string | undefined;
/** @returns The trimmed string, or `undefined` when `value` is not a string. */
export function trimEnd(valueOrOptions: unknown): string | undefined {
    const resolved = readTrimCall({
        valueOrOptions: valueOrOptions,
        functionName: "trimEnd",
    });
    if (resolved === undefined) return undefined;

    return trimUnits({
        value: resolved.value,
        characters: resolved.characters,
        trimAtStart: false,
        trimAtEnd: true,
    });
}
