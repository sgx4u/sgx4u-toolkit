import { formatExpectedError } from "@sgx4u/internal";
import type { ToSignificantDigitsArgumentsType } from "./to-significant-digits.type.js";
import { defaultRoundingMode } from "../constants/number-defaults.constants.js";
import {
    assertRoundingMode,
    roundDecimal,
} from "../utils/round-decimal.util.js";

/**
 * Rounds `value` to `digits` significant digits. More than 17 digits returns the finite value unchanged.
 *
 * @throws {@link RangeError} When `digits` is not a positive integer or `mode` is unknown.
 */
export function toSignificantDigits(
    toSignificantDigitsArguments: ToSignificantDigitsArgumentsType,
): number | undefined {
    const {
        value,
        digits,
        mode = defaultRoundingMode,
    } = toSignificantDigitsArguments;
    assertRoundingMode({
        mode,
        argumentName: "mode",
        functionName: "toSignificantDigits",
    });
    if (!Number.isInteger(digits) || digits < 1) {
        throw new RangeError(
            formatExpectedError(
                "toSignificantDigits",
                "digits",
                "a positive integer",
                digits,
            ),
        );
    }

    if (!Number.isFinite(value)) return undefined;
    if (value === 0) return value;
    if (digits > 17) return value;

    // The decimal exponent comes from the printed form, so the digit count
    // matches what a reader sees. Rounding then runs on the exact value.
    const exponent = Number(Math.abs(value).toExponential().split("e")[1]);

    return roundDecimal({
        value,
        precision: digits - 1 - exponent,
        mode,
    });
}
