import { formatExpectedError } from "@sgx4u/internal";
import { quantileMethods } from "../constants/quantile-methods.constants.js";
import type { QuantileMethodType } from "../types/quantile-method.type.js";
import { interpolateBetween } from "./interpolation.util.js";

const quantileMethodSet: ReadonlySet<string> = new Set(quantileMethods);

/** Throws when `method` is not a quantile method. */
export function assertQuantileMethod({
    method,
    argumentName = "method",
    functionName,
}: {
    method: string;
    argumentName?: string | undefined;
    functionName: string;
}): QuantileMethodType {
    if (!quantileMethodSet.has(method)) {
        throw new RangeError(
            formatExpectedError(
                functionName,
                argumentName,
                "a quantile method",
                method,
            ),
        );
    }

    return method as QuantileMethodType;
}

/** Throws when `percentile` is outside 0 to 100. */
export function assertPercentile({
    percentile,
    functionName,
}: {
    percentile: number;
    functionName: string;
}): void {
    if (!Number.isFinite(percentile) || percentile < 0 || percentile > 100) {
        throw new RangeError(
            formatExpectedError(
                functionName,
                "percentile",
                "a number from 0 to 100",
                percentile,
            ),
        );
    }
}

/** Throws when `probability` is outside 0 to 1. */
export function assertProbability({
    probability,
    functionName,
}: {
    probability: number;
    functionName: string;
}): void {
    if (!Number.isFinite(probability) || probability < 0 || probability > 1) {
        throw new RangeError(
            formatExpectedError(
                functionName,
                "probability",
                "a number from 0 to 1",
                probability,
            ),
        );
    }
}

/**
 * Quantile of a sample. Does not mutate `values`.
 *
 * `"linear"` and `"inclusive"` use Hyndman-Fan type 7. `"exclusive"` uses
 * type 6 and returns `undefined` when the position falls outside the sample.
 * An empty sample, or any non-finite value, returns `undefined`.
 */
export function quantileOf({
    values,
    probability,
    method,
}: {
    values: readonly number[];
    probability: number;
    method: QuantileMethodType;
}): number | undefined {
    if (values.length === 0) return undefined;

    for (const value of values) {
        if (!Number.isFinite(value)) return undefined;
    }

    const sorted = [...values].sort((left, right) => left - right);
    const length = sorted.length;
    if (method === "exclusive") {
        const position = (length + 1) * probability - 1;
        if (position < 0 || position > length - 1) return undefined;

        return interpolateSorted({ sorted, position });
    }

    const position = (length - 1) * probability;
    if (method === "lower") return sorted[Math.floor(position)];
    if (method === "higher") return sorted[Math.ceil(position)];
    if (method === "nearest") return sorted[Math.round(position)];
    if (method === "midpoint") {
        const lower = valueAt({ sorted, index: Math.floor(position) });
        const upper = valueAt({ sorted, index: Math.ceil(position) });

        return midpointOf({ lower, upper });
    }

    return interpolateSorted({ sorted, position });
}

function interpolateSorted({
    sorted,
    position,
}: {
    sorted: readonly number[];
    position: number;
}): number {
    const lower = valueAt({ sorted, index: Math.floor(position) });
    const upper = valueAt({ sorted, index: Math.ceil(position) });

    return interpolateBetween({
        start: lower,
        end: upper,
        amount: position - Math.floor(position),
    });
}

/** The sorted value at an index the caller has already kept inside the list. */
function valueAt({
    sorted,
    index,
}: {
    sorted: readonly number[];
    index: number;
}): number {
    return sorted[index] ?? Number.NaN;
}

/**
 * Number halfway between two finite numbers.
 *
 * The sum overflows for two large numbers of the same sign, so each is
 * halved first then. Halving is exact for numbers that large.
 */
export function midpointOf({
    lower,
    upper,
}: {
    lower: number;
    upper: number;
}): number {
    const total = lower + upper;

    return Number.isFinite(total) ? total / 2 : lower / 2 + upper / 2;
}
