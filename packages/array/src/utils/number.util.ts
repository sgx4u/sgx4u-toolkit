import { rangeError, typeError } from "./errors.util.js";

export function isFiniteInteger(value: unknown): value is number {
    return typeof value === "number" && Number.isInteger(value);
}

/**
 * Requires a positive finite integer.
 *
 * A non-number is a type error. A number that is not a positive integer is
 * a range error, including `0`, fractions, and infinities.
 */
export function assertPositiveInteger({
    name,
    value,
}: {
    name: string;
    value: unknown;
}): number {
    if (typeof value !== "number") {
        throw typeError({
            name,
            requirement: "a positive finite integer",
            received: value,
        });
    }

    if (!Number.isInteger(value) || value < 1) {
        throw rangeError({
            name,
            requirement: "a positive finite integer",
            received: value,
        });
    }

    return value;
}

/**
 * Requires a finite integer greater than or equal to 0.
 *
 * @throws {@link TypeError} When `value` is not a number.
 * @throws {@link RangeError} When `value` is negative, fractional, or not finite.
 */
export function assertNonNegativeInteger({
    name,
    value,
}: {
    name: string;
    value: unknown;
}): number {
    if (typeof value !== "number") {
        throw typeError({
            name,
            requirement: "a finite integer greater than or equal to 0",
            received: value,
        });
    }

    if (!Number.isInteger(value) || value < 0) {
        throw rangeError({
            name,
            requirement: "a finite integer greater than or equal to 0",
            received: value,
        });
    }

    return value;
}

/**
 * Requires any finite integer, including negatives.
 *
 * @throws {@link TypeError} When `value` is not a number.
 * @throws {@link RangeError} When `value` is not a finite integer.
 */
export function assertInteger({
    name,
    value,
}: {
    name: string;
    value: unknown;
}): number {
    if (typeof value !== "number") {
        throw typeError({
            name,
            requirement: "a finite integer",
            received: value,
        });
    }

    if (!Number.isInteger(value)) {
        throw rangeError({
            name,
            requirement: "a finite integer",
            received: value,
        });
    }

    return value;
}

/**
 * Requires a finite number.
 *
 * @throws {@link TypeError} When `value` is not a number.
 * @throws {@link RangeError} When `value` is `NaN` or an infinity.
 */
export function assertFiniteNumber({
    name,
    value,
}: {
    name: string;
    value: unknown;
}): number {
    if (typeof value !== "number") {
        throw typeError({
            name,
            requirement: "a finite number",
            received: value,
        });
    }

    if (!Number.isFinite(value)) {
        throw rangeError({
            name,
            requirement: "a finite number",
            received: value,
        });
    }

    return value;
}

/**
 * Positive finite integer, or `Infinity`.
 *
 * Used for async concurrency. `Infinity` means no cap.
 *
 * @param value - The candidate. `undefined` stays `undefined`.
 * @returns The validated limit, or `undefined` when it was omitted.
 * @throws {@link TypeError} When `value` is not a number.
 * @throws {@link RangeError} When `value` is not `Infinity` or a positive integer.
 */
export function assertConcurrency({
    name,
    value,
}: {
    name: string;
    value: unknown;
}): number | undefined {
    if (value === undefined) return undefined;
    if (typeof value !== "number") {
        throw typeError({
            name,
            requirement: "a positive finite integer or Infinity",
            received: value,
        });
    }

    if (value === Number.POSITIVE_INFINITY) return value;
    if (!Number.isInteger(value) || value < 1) {
        throw rangeError({
            name,
            requirement: "a positive finite integer or Infinity",
            received: value,
        });
    }

    return value;
}
