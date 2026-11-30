import type { RoundToIncrementArgumentsType } from "./round-to-increment.type.js";
import { defaultRoundingMode } from "../constants/number-defaults.constants.js";
import {
    divideDecimal,
    multiplyDecimal,
} from "../utils/decimal-arithmetic.util.js";
import { assertRoundingMode } from "../utils/round-decimal.util.js";
import { roundNumber } from "../round-number/round-number.js";

/**
 * Rounds `value` to the nearest multiple of a positive `increment`.
 *
 * @throws {@link RangeError} When `mode` is unknown.
 */
export function roundToIncrement(
    roundToIncrementArguments: RoundToIncrementArgumentsType,
): number | undefined {
    const {
        value,
        increment,
        mode = defaultRoundingMode,
    } = roundToIncrementArguments;
    assertRoundingMode({
        mode,
        argumentName: "mode",
        functionName: "roundToIncrement",
    });
    if (
        !Number.isFinite(value) ||
        !Number.isFinite(increment) ||
        increment <= 0
    ) {
        return undefined;
    }

    const scaled = divideDecimal({ first: value, second: increment });
    if (scaled === undefined) return undefined;

    const rounded = roundNumber({ value: scaled, mode });

    // A finite quotient always rounds to a finite number.
    return multiplyDecimal({ first: Number(rounded), second: increment });
}
