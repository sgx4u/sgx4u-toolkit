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
            `lower must not be greater than upper. Received lower ${lower.toString()}n, upper ${upper.toString()}n.`,
        );
    }

    if (value < lower) return lower;
    if (value > upper) return upper;

    return value;
}
