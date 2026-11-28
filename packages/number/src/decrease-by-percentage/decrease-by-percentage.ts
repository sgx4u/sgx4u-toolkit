import { subtractDecimal } from "../utils/decimal-arithmetic.util.js";
import { applyPercentage } from "../apply-percentage/apply-percentage.js";

export function decreaseByPercentage(parameters: {
    value: number;
    percent: number;
}): number | undefined {
    const delta = applyPercentage(parameters);
    if (delta === undefined) return undefined;

    return subtractDecimal({ first: parameters.value, second: delta });
}
