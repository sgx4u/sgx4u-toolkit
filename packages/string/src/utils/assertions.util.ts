import { formatExpectedError } from "@sgx4u/internal";

/** Whether `value` is a non-null object that is not an array. */
export function isOptionsRecord(
    value: unknown,
): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Lists allowed strings in error-message order. */
function formatAllowedList(allowed: readonly string[]): string {
    if (allowed.length === 1) return JSON.stringify(allowed[0]);
    if (allowed.length === 2) {
        return `${JSON.stringify(allowed[0])} or ${JSON.stringify(allowed[1])}`;
    }

    const last = allowed[allowed.length - 1];
    const head = allowed
        .slice(0, -1)
        .map((value) => JSON.stringify(value))
        .join(", ");
    return `${head}, or ${JSON.stringify(last)}`;
}

/**
 * Reads an optional string option.
 *
 * @param name - Argument name used in the error.
 * @param value - `undefined` means the caller omitted it.
 * @returns The string, or `undefined` when it was omitted.
 * @throws {@link TypeError} When `value` is present and is not a string.
 */
export function readOptionalString({
    name,
    value,
    functionName,
}: {
    name: string;
    value: unknown;
    functionName: string;
}): string | undefined {
    if (value === undefined) return undefined;
    if (typeof value !== "string") {
        throw new TypeError(
            formatExpectedError(functionName, name, "a string", value),
        );
    }

    return value;
}

/**
 * Reads a required string option.
 *
 * @param name - Argument name used in the error.
 * @throws {@link TypeError} When `value` is not a string.
 */
export function readRequiredString({
    name,
    value,
    functionName,
}: {
    name: string;
    value: unknown;
    functionName: string;
}): string {
    if (typeof value !== "string") {
        throw new TypeError(
            formatExpectedError(functionName, name, "a string", value),
        );
    }

    return value;
}

/**
 * Reads a finite number option.
 *
 * @param name - Argument name used in the error.
 * @param fallback - Value used when `value` is omitted.
 * @throws {@link TypeError} When `value` is present and is not a number.
 * @throws {@link RangeError} When the number is not finite.
 */
export function readFiniteNumber({
    name,
    value,
    fallback,
    functionName,
}: {
    name: string;
    value: unknown;
    fallback?: number | undefined;
    functionName: string;
}): number {
    if (value === undefined) {
        if (fallback === undefined) {
            throw new TypeError(
                formatExpectedError(functionName, name, "a number", undefined),
            );
        }

        return fallback;
    }

    if (typeof value !== "number") {
        throw new TypeError(
            formatExpectedError(functionName, name, "a number", value),
        );
    }

    if (!Number.isFinite(value)) {
        throw new RangeError(
            formatExpectedError(functionName, name, "a finite number", value),
        );
    }

    return value;
}

/**
 * Reads an integer inside an inclusive range.
 *
 * @param name - Argument name used in the error.
 * @param minimum - Lowest accepted integer.
 * @param maximum - Highest accepted integer. Omit for no upper bound.
 * @param fallback - Value used when `value` is omitted.
 * @throws {@link TypeError} When `value` is present and is not a number.
 * @throws {@link RangeError} When the number is not an integer in range.
 */
export function readInteger({
    name,
    value,
    minimum,
    maximum,
    fallback,
    functionName,
}: {
    name: string;
    value: unknown;
    minimum: number;
    maximum: number | undefined;
    fallback?: number | undefined;
    functionName: string;
}): number {
    const number = readFiniteNumber({ name, value, fallback, functionName });
    if (!Number.isInteger(number)) {
        throw new RangeError(
            formatExpectedError(functionName, name, "an integer", number),
        );
    }

    if (number < minimum || (maximum !== undefined && number > maximum)) {
        const range =
            maximum === undefined
                ? `at least ${String(minimum)}`
                : `from ${String(minimum)} through ${String(maximum)}`;
        throw new RangeError(
            formatExpectedError(functionName, name, range, number),
        );
    }

    return number;
}

/**
 * Reads a string that must be one of `allowed`.
 *
 * @typeParam Value - The accepted string union.
 * @param name - Argument name used in the error.
 * @param allowed - Accepted values, in the order used in the error text.
 * @param fallback - Value used when `value` is omitted.
 * @throws {@link TypeError} When `value` is present and is not a string.
 * @throws {@link RangeError} When the string is not one of `allowed`.
 */
export function readEnum<Value extends string>({
    name,
    value,
    allowed,
    fallback,
    functionName,
}: {
    name: string;
    value: unknown;
    allowed: readonly Value[];
    fallback: Value;
    functionName: string;
}): Value {
    if (value === undefined) return fallback;
    if (typeof value !== "string") {
        throw new TypeError(
            formatExpectedError(functionName, name, "a string", value),
        );
    }

    if (!allowed.includes(value as Value)) {
        throw new RangeError(
            formatExpectedError(
                functionName,
                name,
                formatAllowedList(allowed),
                value,
            ),
        );
    }

    return value as Value;
}

/**
 * Reads a boolean option.
 *
 * @param name - Argument name used in the error.
 * @param fallback - Value used when `value` is omitted.
 * @throws {@link TypeError} When `value` is present and is not a boolean.
 */
export function readBoolean({
    name,
    value,
    fallback,
    functionName,
}: {
    name: string;
    value: unknown;
    fallback: boolean;
    functionName: string;
}): boolean {
    if (value === undefined) return fallback;
    if (typeof value !== "boolean") {
        throw new TypeError(
            formatExpectedError(functionName, name, "a boolean", value),
        );
    }

    return value;
}
