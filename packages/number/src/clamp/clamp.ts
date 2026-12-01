import { describeReceived } from "@sgx4u/internal";
import type { ClampArgumentsType } from "./clamp.type.js";
/**
 * Clamps `value` to the inclusive interval `[lower, upper]`. `-0` is preserved when it is the bound that is hit or the value already inside the interval.
 *
 * @throws {@link RangeError} When `lower` is greater than `upper`.
 */
export function clamp(clampArguments: ClampArgumentsType): number | undefined {
    const { value, lower, upper } = clampArguments;
    if (lower > upper) {
        throw new RangeError(
            `clamp: expected "lower" not to be greater than "upper", but received lower ${describeReceived(lower)}, upper ${describeReceived(upper)}.`,
        );
    }

    if (
        !Number.isFinite(value) ||
        !Number.isFinite(lower) ||
        !Number.isFinite(upper)
    ) {
        return undefined;
    }

    if (!(value >= lower)) return lower;
    if (!(value <= upper)) return upper;

    return value;
}
