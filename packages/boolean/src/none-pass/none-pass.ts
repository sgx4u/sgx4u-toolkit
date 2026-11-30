import type { PredicateType } from "../types/predicate.type.js";
import { assertPredicates } from "../utils/assert-predicates.util.js";

/**
 * Returns a predicate that is true when no predicate is true, and an empty list is always true.
 *
 * An empty list returns a predicate that is always `true`. Evaluation stops
 * at the first `true`. If a predicate throws, that exception propagates.
 * The input list is not copied or mutated.
 *
 * @throws {@link TypeError} When `predicates` is not an array, or any entry is not a function.
 * @example
 * nonePass([(value: number) => value < 0])(4); // true
 */
export function nonePass<Value>(
    predicates: readonly PredicateType<Value>[],
): PredicateType<Value> {
    assertPredicates({ predicates, functionName: "nonePass" });

    return (value: Value): boolean => {
        for (const predicate of predicates) {
            if (predicate(value)) return false;
        }

        return true;
    };
}
