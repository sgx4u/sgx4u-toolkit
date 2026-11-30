import type { PredicateType } from "../types/predicate.type.js";
import { describeReceived } from "./describe-received.util.js";

/**
 * Checks that `predicates` is an array of functions.
 *
 * The array is not copied. A later call of the returned predicate uses the
 * same functions. A bad entry throws here, not when that predicate runs.
 *
 * @param functionName - Public name written into the type error.
 * @throws {@link TypeError} When `predicates` is not an array, or any entry is not a function.
 */
export function assertPredicates({
    predicates,
    functionName,
}: {
    predicates: unknown;
    functionName: string;
}): readonly PredicateType<unknown>[] {
    if (!Array.isArray(predicates)) {
        throw new TypeError(
            `${functionName} requires an array of functions. Received ${describeReceived(predicates)}.`,
        );
    }

    for (let index = 0; index < predicates.length; index += 1) {
        const entry = predicates[index];

        if (typeof entry !== "function") {
            throw new TypeError(
                `${functionName} requires every entry to be a function. Entry ${index} is ${describeReceived(entry)}.`,
            );
        }
    }

    return predicates as readonly PredicateType<unknown>[];
}
