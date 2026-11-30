import type { FromBaseArgumentsType } from "./from-base.type.js";
import { integerFromDigits } from "../utils/base-digits.util.js";

/**
 * Parses digits in a base from 2 to 36. A safe integer is a number. A larger integer is a bigint.
 *
 * @throws {@link RangeError} When `base` is outside 2 to 36.
 */
export function fromBase(
    fromBaseArguments: FromBaseArgumentsType,
): number | bigint | undefined {
    return integerFromDigits({
        value: fromBaseArguments.value,
        base: fromBaseArguments.base,
        functionName: "fromBase",
    });
}
