import { describeReceived } from "@sgx4u/internal";
import type { WrapNumberArgumentsType } from "./wrap-number.type.js";
/**
 * Maps `value` into the half-open interval `[lower, upper)`. Useful for angles and cyclic indexes.
 *
 * @throws {@link RangeError} When `lower` is greater than or equal to `upper`.
 *
 * @example
 * wrapNumber({ value: 370, lower: 0, upper: 360 });
 */
export function wrapNumber(
    wrapNumberArguments: WrapNumberArgumentsType,
): number | undefined {
    const { value, lower, upper } = wrapNumberArguments;
    if (!(lower < upper)) {
        throw new RangeError(
            `wrapNumber: expected "lower" to be less than "upper", but received lower ${describeReceived(lower)}, upper ${describeReceived(upper)}.`,
        );
    }

    if (!Number.isFinite(value)) return undefined;

    const width = upper - lower;
    if (!Number.isFinite(width)) return undefined;

    const offset = value - lower;
    const wrapped = lower + (((offset % width) + width) % width);
    return wrapped === upper ? lower : wrapped;
}
