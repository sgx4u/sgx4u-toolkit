import type { PredicateType } from "../types/predicate.type.js";
import { assertPredicates } from "../utils/assert-predicates.util.js";

/**
 * Returns a predicate that is true when every predicate is true, and an empty list is always true.
 *
 * An empty list returns a predicate that is always `true`. Evaluation stops
 * at the first `false`. If a predicate throws, that exception propagates.
 * The input list is not copied or mutated.
 *
 * @throws {@link TypeError} When `predicates` is not an array, or any entry is not a function.
 * @example
 * allPass([(value: number) => value > 0, (value: number) => value < 10])(4); // true
 */
export function allPass<Value>(
    predicates: readonly PredicateType<Value>[],
): PredicateType<Value> {
    assertPredicates({ predicates, functionName: "allPass" });

    return (value: Value): boolean => {
        for (const predicate of predicates) {
            if (!predicate(value)) return false;
        }

        return true;
    };
}
