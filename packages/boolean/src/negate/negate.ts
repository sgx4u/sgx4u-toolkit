import type { PredicateType } from "../types/predicate.type.js";
import { formatExpectedError } from "@sgx4u/internal";

/**
 * Returns a predicate that negates `predicate`.
 *
 * The original function is not mutated. If `predicate` throws, that
 * exception propagates.
 *
 * @throws {@link TypeError} When `predicate` is not a function.
 * @example
 * negate((value: number) => value > 0)(-1); // true
 */
export function negate<Value>(
    predicate: PredicateType<Value>,
): PredicateType<Value> {
    if (typeof predicate !== "function") {
        throw new TypeError(
            formatExpectedError("negate", "predicate", "a function", predicate),
        );
    }

    return (value: Value): boolean => !predicate(value);
}
