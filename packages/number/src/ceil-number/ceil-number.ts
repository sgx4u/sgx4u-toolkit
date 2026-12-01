import type { CeilNumberArgumentsType } from "./ceil-number.type.js";
import { assertPrecision, roundDecimal } from "../utils/round-decimal.util.js";

/**
 * Rounds `value` toward positive infinity at `precision` decimal places.
 *
 * @throws {@link RangeError} When `precision` is not an integer from -308 to 308.
 */
export function ceilNumber(
    ceilNumberArguments: CeilNumberArgumentsType,
): number | undefined {
    const precision = ceilNumberArguments.precision ?? 0;
    assertPrecision({
        precision,
        argumentName: "precision",
        functionName: "ceilNumber",
    });
    return roundDecimal({
        value: ceilNumberArguments.value,
        precision,
        mode: "ceil",
    });
}
