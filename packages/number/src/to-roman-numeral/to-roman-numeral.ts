import { formatExpectedError } from "@sgx4u/internal";
import type { ToRomanNumeralArgumentsType } from "./to-roman-numeral.type.js";
import { romanFromInteger } from "../utils/roman-numeral.util.js";

/**
 * Converts an integer to a Roman numeral. Standard numerals cover 1 to 3999. `style: "extended"` covers 1 to 3999999 using parentheses for thousands, so 4000 is `(IV)`.
 *
 * @throws {@link RangeError} When `style` is unknown.
 */
export function toRomanNumeral(
    toRomanNumeralArguments: ToRomanNumeralArgumentsType,
): string | undefined {
    const style = toRomanNumeralArguments.style ?? "standard";
    if (style !== "standard" && style !== "extended") {
        throw new RangeError(
            formatExpectedError(
                "toRomanNumeral",
                "style",
                '"standard" or "extended"',
                style,
            ),
        );
    }

    return romanFromInteger({ value: toRomanNumeralArguments.value, style });
}
