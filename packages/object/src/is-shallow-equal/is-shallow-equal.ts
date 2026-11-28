import { valuesAreShallowEqual } from "../utils/equal.util.js";
import { isObjectLikeValue } from "../utils/value-kind.util.js";
import type { IsShallowEqualParamsType } from "./is-shallow-equal.type.js";

/**
 * Reports whether two values match one level deep.
 *
 * Nested objects are compared by reference. The function does not throw.
 *
 * @returns `true` when the values match. A non-object argument returns `false`.
 */
export function isShallowEqual(params: IsShallowEqualParamsType): boolean {
    if (!isObjectLikeValue(params)) return false;
    return valuesAreShallowEqual({
        first: params.first,
        second: params.second,
        includeSymbols: params.includeSymbols === true,
    });
}
