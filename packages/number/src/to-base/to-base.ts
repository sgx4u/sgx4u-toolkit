import type { ToBaseArgumentsType } from "./to-base.type.js";
import { digitsFromInteger } from "../utils/base-digits.util.js";

/**
 * Converts an integer to digits in a base from 2 to 36. A bigint keeps full precision. A number outside the safe integer range returns `undefined`.
 *
 * @throws {@link RangeError} When `base` is outside 2 to 36 or `minimumDigits` is not a positive integer.
 *
 * @example
 * toBase({ value: 255, base: 16, prefix: true });
 */
export function toBase(
    toBaseArguments: ToBaseArgumentsType,
): string | undefined {
    return digitsFromInteger({
        value: toBaseArguments.value,
        base: toBaseArguments.base,
        prefix: toBaseArguments.prefix ?? false,
        minimumDigits: toBaseArguments.minimumDigits ?? 1,
        functionName: "toBase",
    });
}
