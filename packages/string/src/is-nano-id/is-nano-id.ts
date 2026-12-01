import { readInteger, readOptionalString } from "../utils/assertions.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import type { IsNanoIDOptionsType } from "./is-nano-id.type.js";

export type { IsNanoIDOptionsType } from "./is-nano-id.type.js";

const defaultAlphabet =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-";

/** Resolved NanoID options after defaults are applied. */
type NanoIDCheckOptionsType = {
    /** Expected number of code points. */
    length: number;
    /** Characters the identifier may use. */
    alphabet: string;
};

/**
 * Reports whether `value` is a NanoID.
 *
 * The default alphabet is `A-Za-z0-9_-` and the default length is 21.
 * Length is counted in Unicode code points. A non-string returns `false`.
 * The input is not changed.
 *
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `length` is not a positive integer.
 */
export function isNanoID(value: unknown): boolean;
export function isNanoID(options: IsNanoIDOptionsType): boolean;
export function isNanoID(valueOrOptions: unknown): boolean {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: readNanoIDOptions,
    });
    if (resolved === undefined) return false;

    return matchesNanoID({
        value: resolved.value,
        length: resolved.options.length,
        alphabet: resolved.options.alphabet,
    });
}

/**
 * Reads NanoID options and applies the defaults.
 *
 * @param record - The flat options object, or an empty object for a bare string.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `length` is not a positive integer.
 */
function readNanoIDOptions(
    record: Record<string, unknown>,
): NanoIDCheckOptionsType {
    return {
        length: readInteger({
            name: "length",
            value: record.length,
            minimum: 1,
            maximum: undefined,
            fallback: 21,
            functionName: "isNanoID",
        }),
        alphabet:
            readOptionalString({
                name: "alphabet",
                value: record.alphabet,
                functionName: "isNanoID",
            }) ?? defaultAlphabet,
    };
}

/**
 * Whether `value` uses only `alphabet` and has `length` code points.
 *
 * @param length - Expected code-point count.
 * @param alphabet - Allowed characters.
 * @returns `true` when both constraints hold. An empty alphabet matches nothing.
 */
function matchesNanoID({
    value,
    length,
    alphabet,
}: {
    value: string;
    length: number;
    alphabet: string;
}): boolean {
    const characters = Array.from(value);
    if (characters.length !== length || alphabet.length === 0) return false;

    const allowed = new Set(Array.from(alphabet));
    return characters.every((character) => allowed.has(character));
}
