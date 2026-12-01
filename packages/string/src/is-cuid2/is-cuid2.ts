import { readInteger } from "../utils/assertions.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import type { IsCUID2OptionsType } from "./is-cuid2.type.js";

export type { IsCUID2OptionsType } from "./is-cuid2.type.js";

/**
 * Reports whether `value` is a CUID2.
 *
 * The default length is 24. The first character is a lowercase letter and
 * the rest are lowercase letters or digits. A non-string returns `false`.
 * The input is not changed.
 *
 * @throws {@link TypeError} When `length` is present and is not a number.
 * @throws {@link RangeError} When `length` is less than 1 or is not an integer.
 */
export function isCUID2(value: unknown): boolean;
export function isCUID2(options: IsCUID2OptionsType): boolean;
export function isCUID2(valueOrOptions: unknown): boolean {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            length: readInteger({
                name: "length",
                value: record.length,
                minimum: 1,
                maximum: undefined,
                fallback: 24,
                functionName: "isCUID2",
            }),
        }),
    });
    if (resolved === undefined) return false;

    const { value, options } = resolved;
    return value.length === options.length && /^[a-z][a-z0-9]*$/u.test(value);
}
