import type { ParsePercentArgumentsType } from "./parse-percent.type.js";
import { parsePercentText } from "../utils/parse-text.util.js";

/**
 * Parses a percentage into a ratio. `"25%"`, `"25 %"`, `"25"`, and `25` are all `0.25`. This is the form-input direction. {@link formatPercent} takes a ratio instead.
 *
 * @throws {@link RangeError} When `locale` is not a valid locale.
 */
export function parsePercent(
    parsePercentArguments: ParsePercentArgumentsType,
): number | undefined {
    return parsePercentText({
        value: parsePercentArguments.value,
        locale: parsePercentArguments.locale,
        functionName: "parsePercent",
    });
}
