import { valuesAreEqualWith } from "../utils/equal.util.js";
import type { EqualVisitType } from "../utils/equal.util.js";
import { assertFunction } from "../utils/describe-received.util.js";
import { isObjectLikeValue } from "../utils/value-kind.util.js";
import type { IsEqualWithArgumentsType } from "./is-equal-with.type.js";

/**
 * Reports whether two values match, with a comparator at each pair.
 *
 * `undefined` from `comparator` keeps the default rule. Symbol keys are
 * compared only when `includeSymbols` is `true`. Non-enumerable string keys
 * stay out of the comparison.
 *
 * @throws {@link TypeError} When `comparator` is not a function.
 * @example
 * isEqualWith({
 *     first: { a: 1 },
 *     second: { a: "1" },
 *     comparator: ({ first, second }) =>
 *         typeof first === "number" && typeof second === "string"
 *             ? first === Number(second)
 *             : undefined,
 * });
 */
export function isEqualWith(
    isEqualWithArguments: IsEqualWithArgumentsType,
): boolean {
    const record = isObjectLikeValue(isEqualWithArguments)
        ? isEqualWithArguments
        : undefined;
    const comparator = readComparator(record?.comparator);
    return valuesAreEqualWith({
        first: record?.first,
        second: record?.second,
        options: {
            includeNonEnumerable: false,
            includeSymbols: record?.includeSymbols === true,
        },
        comparator,
    });
}

/**
 * Requires `comparator` to be a function.
 *
 * @param value - The `comparator` field.
 * @throws {@link TypeError} When `value` is not a function.
 */
function readComparator(
    value: unknown,
): (details: EqualVisitType) => boolean | undefined {
    assertFunction({ functionName: "isEqualWith", value, name: "comparator" });
    return value as (details: EqualVisitType) => boolean | undefined;
}
