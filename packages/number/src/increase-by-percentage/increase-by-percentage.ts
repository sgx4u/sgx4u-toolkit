import { addDecimal } from "../utils/decimal-arithmetic.util.js";
import { applyPercentage } from "../apply-percentage/apply-percentage.js";

export function increaseByPercentage(parameters: {
    value: number;
    percent: number;
}): number | undefined {
    const delta = applyPercentage(parameters);
    if (delta === undefined) return undefined;

    return addDecimal({ first: parameters.value, second: delta });
}
