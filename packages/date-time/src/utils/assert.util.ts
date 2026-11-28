import { rangeError, typeError } from "./error.util.js";

/**
 * @param argumentName - The parameter name, without backticks.
 * @throws {@link TypeError} When `value` is not a number.
 * @throws {@link RangeError} When `value` is `NaN` or an infinity.
 */
export function assertFiniteNumber({
    value,
    argumentName,
}: {
    value: unknown;
    argumentName: string;
}): number {
    if (typeof value !== "number") {
        throw typeError({ argumentName, requirement: "a number", value });
    }

    if (!Number.isFinite(value)) {
        throw rangeError({
            argumentName,
            requirement: "a finite number",
            value,
        });
    }

    return value;
}

/**
 * @param argumentName - The parameter name, without backticks.
 * @throws {@link TypeError} When `value` is not a number.
 * @throws {@link RangeError} When `value` is not a finite integer.
 */
export function assertInteger({
    value,
    argumentName,
}: {
    value: unknown;
    argumentName: string;
}): number {
    const numberValue = assertFiniteNumber({ value, argumentName });
    if (!Number.isInteger(numberValue)) {
        throw rangeError({
            argumentName,
            requirement: "an integer",
            value: numberValue,
        });
    }

    return numberValue;
}

/**
 * @param argumentName - The parameter name, without backticks.
 * @param minimum - The smallest allowed integer.
 * @param maximum - The largest allowed integer.
 * @throws {@link TypeError} When `value` is not a number.
 * @throws {@link RangeError} When `value` is outside the range or not an integer.
 */
export function assertIntegerInRange({
    value,
    argumentName,
    minimum,
    maximum,
}: {
    value: unknown;
    argumentName: string;
    minimum: number;
    maximum: number;
}): number {
    const integerValue = assertInteger({ value, argumentName });
    if (integerValue < minimum || integerValue > maximum) {
        throw rangeError({
            argumentName,
            requirement: `an integer from ${String(minimum)} to ${String(maximum)}`,
            value: integerValue,
        });
    }

    return integerValue;
}
