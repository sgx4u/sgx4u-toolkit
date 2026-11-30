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

    const sign = value < 0 ? -1n : 1n;
    let remainder = Math.abs(value);
    const wholePart = Math.floor(remainder);
    if (!Number.isInteger(wholePart)) return undefined;

    let previousNumerator = 1n;
    let numerator = BigInt(wholePart);
    let previousDenominator = 0n;
    let denominator = 1n;
    const maximum = BigInt(maximumDenominator);

    const fractional = remainder - Number(numerator);
    if (!isNegligibleFraction({ fractional, scale: remainder })) {
        remainder = 1 / fractional;
        for (;;) {
            const whole = Math.floor(remainder);
            if (!Number.isSafeInteger(whole)) break;

            const wholeInteger = BigInt(whole);
            const nextNumerator = wholeInteger * numerator + previousNumerator;
            const nextDenominator =
                wholeInteger * denominator + previousDenominator;
            if (nextDenominator > maximum) break;

            previousNumerator = numerator;
            numerator = nextNumerator;
            previousDenominator = denominator;
            denominator = nextDenominator;

            const nextFractional = remainder - whole;
            if (
                isNegligibleFraction({
                    fractional: nextFractional,
                    scale: remainder,
                })
            ) {
                break;
            }
            remainder = 1 / nextFractional;
        }
    }

    return safeFraction({
        numerator: sign * numerator,
        denominator,
    });
}

/**
 * Whether `fractional` is closer than one unit in the last place of `scale`.
 *
 * An absolute cutoff treats every value below that cutoff as zero, so a
 * tiny non-zero value never reaches the continued fraction.
 */
function isNegligibleFraction({
    fractional,
    scale,
}: {
    fractional: number;
    scale: number;
}): boolean {
    if (fractional === 0) return true;

    return fractional <= Number.EPSILON * Math.abs(scale);
}

function safeFraction({
    numerator,
    denominator,
}: {
    numerator: bigint;
    denominator: bigint;
}): FractionType | undefined {
    // The denominator never exceeds a safe maximum, so only the numerator can overflow.
    if (
        numerator > BigInt(Number.MAX_SAFE_INTEGER) ||
        numerator < BigInt(Number.MIN_SAFE_INTEGER)
    ) {
        return undefined;
    }

    return { numerator: Number(numerator), denominator: Number(denominator) };
}
