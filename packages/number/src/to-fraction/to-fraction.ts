import type {
    FractionType,
    ToFractionArgumentsType,
} from "./to-fraction.type.js";

/**
 * Approximates `value` with a continued fraction whose denominator is at most `maximumDenominator`.
 */
export function toFraction(
    toFractionArguments: ToFractionArgumentsType,
): FractionType | undefined {
    return approximateFraction({
        value: toFractionArguments.value,
        maximumDenominator: toFractionArguments.maximumDenominator ?? 10000,
    });
}

/** Continued-fraction approximation of `value` within `maximumDenominator`. */
function approximateFraction({
    value,
    maximumDenominator,
}: {
    value: number;
    maximumDenominator: number;
}): FractionType | undefined {
    if (!Number.isFinite(value)) return undefined;
    if (!Number.isInteger(maximumDenominator) || maximumDenominator < 1) {
        return undefined;
    }
    if (!Number.isSafeInteger(maximumDenominator)) return undefined;

    const sign = value < 0 ? -1 : 1;
    let remainder = Math.abs(value);
    let previousNumerator = 1;
    let numerator = Math.floor(remainder);
    let previousDenominator = 0;
    let denominator = 1;

    const fractional = remainder - numerator;
    if (fractional < 1e-12) {
        return safeFraction({ numerator: sign * numerator, denominator });
    }
    remainder = 1 / fractional;
    for (;;) {
        const whole = Math.floor(remainder);
        const nextNumerator = whole * numerator + previousNumerator;
        const nextDenominator = whole * denominator + previousDenominator;
        if (nextDenominator > maximumDenominator) {
            break;
        }
        previousNumerator = numerator;
        numerator = nextNumerator;
        previousDenominator = denominator;
        denominator = nextDenominator;
        const nextFractional = remainder - whole;
        if (nextFractional < 1e-12) {
            break;
        }
        remainder = 1 / nextFractional;
    }

    return safeFraction({
        numerator: sign * numerator,
        denominator,
    });
}

function safeFraction({
    numerator,
    denominator,
}: {
    numerator: number;
    denominator: number;
}): FractionType | undefined {
    // The denominator never exceeds a safe maximum, so only the numerator can overflow.
    if (!Number.isSafeInteger(numerator)) return undefined;

    return { numerator, denominator };
}
