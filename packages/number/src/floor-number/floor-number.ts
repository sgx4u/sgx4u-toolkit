import type { FloorNumberArgumentsType } from "./floor-number.type.js";
import { roundNumber } from "../round-number/round-number.js";

/**
 * Rounds `value` toward negative infinity at `precision` decimal places.
 *
 * @throws {@link RangeError} When `precision` is not an integer from -308 to 308.
 */
export function floorNumber(
    floorNumberArguments: FloorNumberArgumentsType,
): number | undefined {
    return roundNumber({
        value: floorNumberArguments.value,
        precision: floorNumberArguments.precision ?? 0,
        mode: "floor",
    });
}
