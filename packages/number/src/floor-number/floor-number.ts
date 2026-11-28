import { roundNumber } from "../round-number/round-number.js";

/**
 * Rounds `value` toward negative infinity at `precision` decimal places.
 *
 * @throws {@link RangeError} When `precision` is not an integer from -308 to 308.
 */
export function floorNumber(parameters: {
    value: number;
    precision?: number;
}): number | undefined {
    return roundNumber({
        value: parameters.value,
        precision: parameters.precision ?? 0,
        mode: "floor",
    });
}
