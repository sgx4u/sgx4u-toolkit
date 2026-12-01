import type { TruncateNumberArgumentsType } from "./truncate-number.type.js";
import { assertPrecision, roundDecimal } from "../utils/round-decimal.util.js";

/**
 * Rounds `value` toward zero at `precision` decimal places.
 *
 * @throws {@link RangeError} When `precision` is not an integer from -308 to 308.
 *
 * @example
 * truncateNumber({ value: -1.8 });
 */
export function truncateNumber(
    truncateNumberArguments: TruncateNumberArgumentsType,
): number | undefined {
    const precision = truncateNumberArguments.precision ?? 0;
    assertPrecision({
        precision,
        argumentName: "precision",
        functionName: "truncateNumber",
    });
    return roundDecimal({
        value: truncateNumberArguments.value,
        precision,
        mode: "trunc",
    });
}
