import type { RoundNumberArgumentsType } from "./round-number.type.js";
import { defaultRoundingMode } from "../constants/number-defaults.constants.js";
import {
    assertPrecision,
    assertRoundingMode,
    roundDecimal,
} from "../utils/round-decimal.util.js";

/**
 * Rounds `value` to `precision` decimal places. A negative precision rounds to tens, hundreds, and so on. The mode matches `Intl.NumberFormat` and defaults to `halfExpand`.
 *
 * @throws {@link RangeError} When `mode` is unknown or `precision` is not an integer from -308 to 308.
 */
export function roundNumber(
    roundNumberArguments: RoundNumberArgumentsType,
): number | undefined {
    const precision = roundNumberArguments.precision ?? 0;
    const mode = roundNumberArguments.mode ?? defaultRoundingMode;
    assertPrecision({
        precision,
        argumentName: "precision",
        functionName: "roundNumber",
    });
    assertRoundingMode({
        mode,
        argumentName: "mode",
        functionName: "roundNumber",
    });

    return roundDecimal({ value: roundNumberArguments.value, precision, mode });
}
