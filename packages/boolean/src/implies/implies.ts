import { formatExpectedError } from "@sgx4u/internal";

import type { ImpliesInputType } from "./implies.type.js";

/**
 * Reports whether `antecedent` implies `consequent`.
 *
 * The result is `!antecedent || consequent`. Either value not being a
 * primitive boolean returns `undefined`. The call takes one flat object.
 *
 * @throws {@link TypeError} When `input` is not a non-array object.
 * @example
 * implies({ antecedent: false, consequent: false }); // true
 */
export function implies(input: ImpliesInputType): boolean | undefined {
    if (typeof input !== "object" || input === null || Array.isArray(input)) {
        throw new TypeError(
            formatExpectedError("implies", "input", "an object", input),
        );
    }

    if (
        typeof input.antecedent !== "boolean" ||
        typeof input.consequent !== "boolean"
    ) {
        return undefined;
    }

    return !input.antecedent || input.consequent;
}
