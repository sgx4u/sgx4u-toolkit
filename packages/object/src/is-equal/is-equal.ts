import { valuesAreEqual } from "../utils/equal.util.js";
import { isObjectLikeValue } from "../utils/value-kind.util.js";
import type { IsEqualArgumentsType } from "./is-equal.type.js";

/**
 * Reports whether two values have the same structure.
 *
 * `NaN` equals `NaN`, `+0` equals `-0`, and invalid dates are equal. Cycles
 * are always tolerated: `circular` is ignored, and the function does not
 * throw.
 *
 * @returns `true` when the values match. A non-object argument returns `false`.
 */
export function isEqual(isEqualArguments: IsEqualArgumentsType): boolean {
    if (!isObjectLikeValue(isEqualArguments)) return false;

    return valuesAreEqual({
        first: isEqualArguments.first,
        second: isEqualArguments.second,
        options: {
            includeNonEnumerable:
                isEqualArguments.includeNonEnumerable === true,
            includeSymbols: isEqualArguments.includeSymbols === true,
        },
    });
}
