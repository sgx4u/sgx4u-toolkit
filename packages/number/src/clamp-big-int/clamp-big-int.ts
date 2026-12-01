import { describeReceived } from "@sgx4u/internal";
import type { ClampBigIntArgumentsType } from "./clamp-big-int.type.js";
/**
 * Clamps a bigint to an inclusive range.
 *
 * @throws {@link RangeError} When `lower` is greater than `upper`.
 */
export function clampBigInt(
    clampBigIntArguments: ClampBigIntArgumentsType,
): bigint | undefined {
    const { value, lower, upper } = clampBigIntArguments;
    if (lower > upper) {
        throw new RangeError(
            `clampBigInt: expected "lower" not to be greater than "upper", but received lower ${describeReceived(lower)}, upper ${describeReceived(upper)}.`,
        );
    }

    if (value < lower) return lower;
    if (value > upper) return upper;

    return value;
}
