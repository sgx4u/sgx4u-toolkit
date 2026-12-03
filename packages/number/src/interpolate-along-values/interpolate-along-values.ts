import type { InterpolateAlongValuesArgumentsType } from "./interpolate-along-values.type.js";
import { interpolateBetween } from "../utils/interpolation.util.js";
/**
 * Walks a piecewise-linear path through `values` as `amount` goes from 0 to 1. Amounts outside that interval extrapolate from the first or last segment.
 */
export function interpolateAlongValues(
    interpolateAlongValuesArguments: InterpolateAlongValuesArgumentsType,
): number | undefined {
    const { values, amount } = interpolateAlongValuesArguments;
    if (!Number.isFinite(amount) || values.length < 2) return undefined;

    for (const value of values) {
        if (!Number.isFinite(value)) return undefined;
    }

    const segments = values.length - 1;
    const scaled = amount * segments;
    if (amount <= 0) {
        const [first = 0, second = 0] = values;

        return finiteOrUndefined(
            interpolateBetween({ start: first, end: second, amount: scaled }),
        );
    }

    if (amount >= 1) {
        const [penultimate = 0, last = 0] = values.slice(segments - 1);

        return finiteOrUndefined(
            interpolateBetween({
                start: penultimate,
                end: last,
                amount: scaled - (segments - 1),
            }),
        );
    }

    const index = Math.floor(scaled);
    const [left = 0, right = 0] = values.slice(index, index + 2);

    return finiteOrUndefined(
        interpolateBetween({ start: left, end: right, amount: scaled - index }),
    );
}

function finiteOrUndefined(value: number): number | undefined {
    return Number.isFinite(value) ? value : undefined;
}
