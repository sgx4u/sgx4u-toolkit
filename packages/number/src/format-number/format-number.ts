import type { FormatNumberArgumentsType } from "./format-number.type.js";
import { formatFiniteNumber } from "../utils/format-number.util.js";

/**
 * Formats a finite number with `Intl.NumberFormat`. A non-finite value returns `undefined` and is not printed as `NaN` or infinity.
 *
 * @throws {@link RangeError} When `locale`, `numberingSystem`, or `roundingMode` is invalid.
 */
export function formatNumber(
    formatNumberArguments: FormatNumberArgumentsType,
): string | undefined {
    const { value, ...request } = formatNumberArguments;
    return formatFiniteNumber({ value, request, functionName: "formatNumber" });
}
