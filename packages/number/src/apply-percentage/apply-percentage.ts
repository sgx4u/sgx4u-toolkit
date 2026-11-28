import {
    divideDecimal,
    multiplyDecimal,
} from "../utils/decimal-arithmetic.util.js";

/** Returns `value * (percent / 100)`. */
export function applyPercentage(parameters: {
    value: number;
    percent: number;
}): number | undefined {
    if (
        !Number.isFinite(parameters.value) ||
        !Number.isFinite(parameters.percent)
    ) {
        return undefined;
    }

    const ratio = divideDecimal({ first: parameters.percent, second: 100 });
    if (ratio === undefined) return undefined;

    return multiplyDecimal({ first: parameters.value, second: ratio });
}
