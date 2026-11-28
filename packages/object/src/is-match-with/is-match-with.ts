import { matchesSpecification } from "../is-match/is-match.js";
import type { MatchVisitType } from "../is-match/is-match.type.js";
import { assertFunction } from "../utils/describe-received.util.js";
import { isObjectLikeValue } from "../utils/value-kind.util.js";
import type { IsMatchWithArgumentsType } from "./is-match-with.type.js";

/**
 * Reports whether `object` matches `specification`, with a comparator.
 *
 * `undefined` from `comparator` keeps the default `isMatch` rule for that
 * step. A boolean decides the step.
 *
 * @throws {TypeError} When `comparator` is not a function.
 * @example
 * isMatchWith({
 *     object: { a: 2 },
 *     specification: { a: 1 },
 *     comparator: ({ object, specification }) =>
 *         typeof object === "number" && typeof specification === "number"
 *             ? object > specification
 *             : undefined,
 * });
 */
export function isMatchWith(
    isMatchWithArguments: IsMatchWithArgumentsType,
): boolean {
    const record = isObjectLikeValue(isMatchWithArguments)
        ? isMatchWithArguments
        : undefined;
    const comparator = readComparator(record?.comparator);
    return matchesSpecification({
        object: record?.object,
        specification: record?.specification,
        comparator,
    });
}

/**
 * Requires `comparator` to be a function.
 *
 * @param value - The `comparator` field.
 * @throws {TypeError} When `value` is not a function.
 */
function readComparator(
    value: unknown,
): (details: MatchVisitType) => boolean | undefined {
    assertFunction({ value, name: "comparator" });
    return value as (details: MatchVisitType) => boolean | undefined;
}
