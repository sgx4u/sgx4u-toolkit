import type { PredicateType } from "../types/predicate.type.js";
import { assertPredicates } from "../utils/assert-predicates.util.js";

/**
 * Returns a predicate that is true when exactly one predicate is true, and an empty list is always false.
 *
 * An empty list returns a predicate that is always `false`. Evaluation can
 * stop once a second predicate returns `true`. If a predicate throws, that
 * exception propagates. The input list is not copied or mutated.
 *
 * @throws {@link TypeError} When `predicates` is not an array, or any entry is not a function.
 * @example
 * exactlyOnePass([(value: number) => value > 0, (value: number) => value > 10])(4); // true
 */
export function exactlyOnePass<Value>(
    predicates: readonly PredicateType<Value>[],
): PredicateType<Value> {
    assertPredicates({ predicates, functionName: "exactlyOnePass" });

    return (value: Value): boolean => {
        let matches = 0;

        for (const predicate of predicates) {
            if (!predicate(value)) continue;

            matches += 1;
            if (matches > 1) return false;
        }

        return matches === 1;
    };
}
