import type { CeilNumberArgumentsType } from "./ceil-number.type.js";
import { roundNumber } from "../round-number/round-number.js";

/**
 * Rounds `value` toward positive infinity at `precision` decimal places.
 *
 * @throws {@link RangeError} When `precision` is not an integer from -308 to 308.
 */
export function ceilNumber(
    ceilNumberArguments: CeilNumberArgumentsType,
): number | undefined {
    return roundNumber({
        value: ceilNumberArguments.value,
        precision: ceilNumberArguments.precision ?? 0,
        mode: "ceil",
    });
}
