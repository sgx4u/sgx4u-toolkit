import type { GetNumberFormatPartsArgumentsType } from "./get-number-format-parts.type.js";
import { formatFiniteParts } from "../utils/format-number.util.js";

/**
 * Returns the `Intl.NumberFormatPart` list for a finite number.
 *
 * @throws {@link RangeError} When `locale`, `numberingSystem`, or `roundingMode` is invalid.
 */
export function getNumberFormatParts(
    getNumberFormatPartsArguments: GetNumberFormatPartsArgumentsType,
): Intl.NumberFormatPart[] | undefined {
    const { value, ...request } = getNumberFormatPartsArguments;
    return formatFiniteParts({
        value,
        request,
        functionName: "getNumberFormatParts",
    });
}
