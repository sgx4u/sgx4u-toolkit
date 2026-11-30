import { matchesSpecification } from "../utils/match.util.js";
import { isObjectLikeValue } from "../utils/value-kind.util.js";
import type { IsMatchArgumentsType } from "./is-match.type.js";

/**
 * Reports whether `object` has at least the structure in `specification`.
 *
 * Extra keys on `object` are allowed. Nested plain objects recurse. Arrays
 * match by index and may be longer than the specification. Primitives, and
 * any specification that is not a plain object or an array, use deep
 * equality. `null` matches only `null`. A hole in a specification array adds
 * no constraint. The function does not throw.
 *
 * @returns `true` when `object` satisfies `specification`. A non-object argument returns `false`.
 */
export function isMatch(isMatchArguments: IsMatchArgumentsType): boolean {
    if (!isObjectLikeValue(isMatchArguments)) return false;

    return matchesSpecification({
        object: isMatchArguments.object,
        specification: isMatchArguments.specification,
        comparator: undefined,
    });
}
