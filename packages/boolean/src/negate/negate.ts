import type { PredicateType } from "../types/predicate.type.js";
import { describeReceived } from "../utils/describe-received.util.js";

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
            `predicate must be a function. Received ${describeReceived(predicate)}.`,
        );
    }

    return (value: Value): boolean => !predicate(value);
}
