import type { TruncateNumberArgumentsType } from "./truncate-number.type.js";
import { roundNumber } from "../round-number/round-number.js";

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
    return roundNumber({
        value: truncateNumberArguments.value,
        precision: truncateNumberArguments.precision ?? 0,
        mode: "trunc",
    });
}
