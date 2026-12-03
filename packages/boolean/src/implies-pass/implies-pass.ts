import type { PredicateType } from "../types/predicate.type.js";
import { formatExpectedError } from "@sgx4u/internal";

import type { ImpliesPassInputType } from "./implies-pass.type.js";

/**
 * Returns a predicate for `!antecedent(value) || consequent(value)`.
 *
 * `consequent` is not called when `antecedent` returns `false`. A truthy
 * result from either predicate counts as `true`, and the returned predicate
 * always returns a boolean. If either predicate throws, that exception
 * propagates. The call takes one flat object.
 *
 * @throws {@link TypeError} When `input` is not a non-array object, or either property is not a function.
 * @example
 * impliesPass({
 *     antecedent: (value: number) => value > 0,
 *     consequent: (value: number) => value < 10,
 * })(4); // true
 */
export function impliesPass<Value>(
    input: ImpliesPassInputType<Value>,
): PredicateType<Value> {
    if (typeof input !== "object" || input === null || Array.isArray(input)) {
        throw new TypeError(
            formatExpectedError("impliesPass", "input", "an object", input),
        );
    }

    if (typeof input.antecedent !== "function") {
        throw new TypeError(
            formatExpectedError(
                "impliesPass",
                "antecedent",
                "a function",
                input.antecedent,
            ),
        );
    }

    if (typeof input.consequent !== "function") {
        throw new TypeError(
            formatExpectedError(
                "impliesPass",
                "consequent",
                "a function",
                input.consequent,
            ),
        );
    }

    const antecedent = input.antecedent;
    const consequent = input.consequent;

    return (value: Value): boolean => {
        if (!antecedent(value)) return true;
        return Boolean(consequent(value));
    };
}
