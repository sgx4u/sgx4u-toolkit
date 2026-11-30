import { rangeError, typeError } from "./errors.util.js";

/**
 * Requires a finite integer greater than or equal to 0.
 *
 * @throws {@link TypeError} When `value` is not a number.
 * @throws {@link RangeError} When `value` is negative, fractional, or not finite.
 */
export function assertNonNegativeInteger({
    functionName,
    name,
    value,
}: {
    functionName: string;
    name: string;
    value: unknown;
}): number {
    if (typeof value !== "number") {
        throw typeError({
            functionName: functionName,
            name,
            requirement: "a finite integer greater than or equal to 0",
            received: value,
        });
    }

    if (!Number.isInteger(value) || value < 0) {
        throw rangeError({
            functionName: functionName,
            name,
            requirement: "a finite integer greater than or equal to 0",
            received: value,
        });
    }

    return value;
}

/**
 * Requires a finite integer greater than or equal to 1.
 *
 * @throws {@link TypeError} When `value` is not a number.
 * @throws {@link RangeError} When `value` is less than 1, fractional, or not finite.
 */
export function assertPositiveInteger({
    functionName,
    name,
    value,
}: {
    functionName: string;
    name: string;
    value: unknown;
}): number {
    if (typeof value !== "number") {
        throw typeError({
            functionName: functionName,
            name,
            requirement: "a finite integer greater than or equal to 1",
            received: value,
        });
    }

    if (!Number.isInteger(value) || value < 1) {
        throw rangeError({
            functionName: functionName,
            name,
            requirement: "a finite integer greater than or equal to 1",
            received: value,
        });
    }

    return value;
}

/**
 * Requires a finite number greater than or equal to 0.
 *
 * @throws {@link TypeError} When `value` is not a number.
 * @throws {@link RangeError} When `value` is negative or not finite.
 */
export function assertNonNegativeNumber({
    functionName,
    name,
    value,
}: {
    functionName: string;
    name: string;
    value: unknown;
}): number {
    if (typeof value !== "number") {
        throw typeError({
            functionName: functionName,
            name,
            requirement: "a finite number greater than or equal to 0",
            received: value,
        });
    }

    if (!Number.isFinite(value) || value < 0) {
        throw rangeError({
            functionName: functionName,
            name,
            requirement: "a finite number greater than or equal to 0",
            received: value,
        });
    }

    return value;
}

/**
 * Requires any finite number, including negatives and zero.
 *
 * @throws {@link TypeError} When `value` is not a number.
 * @throws {@link RangeError} When `value` is not finite.
 */
export function assertFiniteNumber({
    functionName,
    name,
    value,
}: {
    functionName: string;
    name: string;
    value: unknown;
}): number {
    if (typeof value !== "number") {
        throw typeError({
            functionName: functionName,
            name,
            requirement: "a finite number",
            received: value,
        });
    }

    if (!Number.isFinite(value)) {
        throw rangeError({
            functionName: functionName,
            name,
            requirement: "a finite number",
            received: value,
        });
    }

    return value;
}

/**
 * Requires a finite number greater than 0.
 *
 * @throws {@link TypeError} When `value` is not a number.
 * @throws {@link RangeError} When `value` is not finite or is less than or equal to 0.
 */
export function assertPositiveNumber({
    functionName,
    name,
    value,
}: {
    functionName: string;
    name: string;
    value: unknown;
}): number {
    if (typeof value !== "number") {
        throw typeError({
            functionName: functionName,
            name,
            requirement: "a finite number greater than 0",
            received: value,
        });
    }

    if (!Number.isFinite(value) || value <= 0) {
        throw rangeError({
            functionName: functionName,
            name,
            requirement: "a finite number greater than 0",
            received: value,
        });
    }

    return value;
}

/**
 * Requires `minimumDelay` to be no longer than `maximumDelay`.
 *
 * A minimum above the cap would be cut down to the cap on every attempt,
 * so the minimum the caller asked for could never happen.
 *
 * @throws {@link RangeError} When `options.minimumDelay` is greater than `options.maximumDelay`.
 */
export function assertDelayRange({
    functionName,
    minimumDelay,
    maximumDelay,
}: {
    functionName: string;
    minimumDelay: number;
    maximumDelay: number;
}): void {
    if (minimumDelay <= maximumDelay) return;

    throw rangeError({
        functionName: functionName,
        name: "options.minimumDelay",
        requirement: `less than or equal to \`options.maximumDelay\` (${maximumDelay})`,
        received: minimumDelay,
    });
}
