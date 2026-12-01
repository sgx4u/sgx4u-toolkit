import type { FloorNumberArgumentsType } from "./floor-number.type.js";
import { assertPrecision, roundDecimal } from "../utils/round-decimal.util.js";

/**
 * Rounds `value` toward negative infinity at `precision` decimal places.
 *
 * @throws {@link RangeError} When `precision` is not an integer from -308 to 308.
 */
export function floorNumber(
    floorNumberArguments: FloorNumberArgumentsType,
): number | undefined {
    const precision = floorNumberArguments.precision ?? 0;
    assertPrecision({
        precision,
        argumentName: "precision",
        functionName: "floorNumber",
    });
    return roundDecimal({
        value: floorNumberArguments.value,
        precision,
        mode: "floor",
    });
}
