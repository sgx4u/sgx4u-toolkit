import { readTrimCall, trimUnits } from "../utils/trim.util.js";
import type { TrimOptionsType } from "./trim.type.js";

/**
 * Trims graphemes from both ends of `value`.
 *
 * With no `characters`, Unicode whitespace is removed. Otherwise each
 * grapheme of `characters` is trimmed. The input is not changed.
 *
 * @returns The trimmed string, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When `characters` is present and is not a string.
 */
export function trim(value: string): string | undefined;
/** @returns The trimmed string, or `undefined` when `value` is not a string. */
export function trim(options: TrimOptionsType): string | undefined;
/** @returns The trimmed string, or `undefined` when `value` is not a string. */
export function trim(valueOrOptions: unknown): string | undefined {
    const resolved = readTrimCall({
        valueOrOptions: valueOrOptions,
        functionName: "trim",
    });
    if (resolved === undefined) return undefined;

    return trimUnits({
        value: resolved.value,
        characters: resolved.characters,
        trimAtStart: true,
        trimAtEnd: true,
    });
}
