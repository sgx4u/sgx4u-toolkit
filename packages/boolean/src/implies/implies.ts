import { describeReceived } from "../utils/describe-received.util.js";
import type { ImpliesInputType } from "./implies.type.js";

/**
 * Reports whether `antecedent` implies `consequent`.
 *
 * The result is `!antecedent || consequent`. Either value not being a
 * primitive boolean returns `undefined`. The call takes one flat object.
 *
 * @throws {@link TypeError} When `input` is not a non-null object.
 * @example
 * implies({ antecedent: false, consequent: false }); // true
 */
export function implies(input: ImpliesInputType): boolean | undefined {
    if (typeof input !== "object" || input === null) {
        throw new TypeError(
            `implies requires an object. Received ${describeReceived(input)}.`,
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
