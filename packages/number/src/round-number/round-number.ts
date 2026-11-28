import type { RoundingModeType } from "../types/rounding-mode.type.js";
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
export function roundNumber(parameters: {
    value: number;
    precision?: number;
    mode?: RoundingModeType;
}): number | undefined {
    const precision = parameters.precision ?? 0;
    const mode = parameters.mode ?? defaultRoundingMode;
    assertPrecision({ precision, argumentName: "precision" });
    assertRoundingMode({ mode, argumentName: "mode" });

    return roundDecimal({ value: parameters.value, precision, mode });
}
