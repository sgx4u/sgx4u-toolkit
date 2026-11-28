import {
    divideDecimal,
    multiplyDecimal,
} from "../utils/decimal-arithmetic.util.js";

/**
 * Returns `100 * part / whole`, so a quarter of a whole is `25`. A whole of zero returns `undefined`.
 */
export function getPercentage(parameters: {
    part: number;
    whole: number;
}): number | undefined {
    if (
        !Number.isFinite(parameters.part) ||
        !Number.isFinite(parameters.whole) ||
        parameters.whole === 0
    ) {
        return undefined;
    }

    const scaled = multiplyDecimal({ first: parameters.part, second: 100 });
    if (scaled === undefined) return undefined;

    return divideDecimal({ first: scaled, second: parameters.whole });
}
