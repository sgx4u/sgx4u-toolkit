import {
    divideDecimal,
    multiplyDecimal,
    subtractDecimal,
} from "../utils/decimal-arithmetic.util.js";

/**
 * Returns `100 * (to - from) / from`. A `from` of zero returns `undefined`.
 */
export function getPercentageChange(parameters: {
    from: number;
    to: number;
}): number | undefined {
    if (
        !Number.isFinite(parameters.from) ||
        !Number.isFinite(parameters.to) ||
        parameters.from === 0
    ) {
        return undefined;
    }

    const difference = subtractDecimal({
        first: parameters.to,
        second: parameters.from,
    });
    if (difference === undefined) return undefined;

    const scaled = multiplyDecimal({ first: difference, second: 100 });
    if (scaled === undefined) return undefined;

    return divideDecimal({ first: scaled, second: parameters.from });
}
