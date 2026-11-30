import { formatExpectedError } from "@sgx4u/internal";

/**
 * @param functionName - The public function that is throwing.
 * @param argumentName - The parameter or option path.
 * @param requirement - What the argument must be, without a leading "to be".
 */
export function typeError({
    functionName,

    argumentName,
    requirement,
    value,
}: {
    functionName: string;
    argumentName: string;
    requirement: string;
    value: unknown;
}): TypeError {
    return new TypeError(
        formatExpectedError(functionName, argumentName, requirement, value),
    );
}

/**
 * @param functionName - The public function that is throwing.
 * @param argumentName - The parameter or option path.
 * @param requirement - What the argument must be, without a leading "to be".
 */
export function rangeError({
    functionName,

    argumentName,
    requirement,
    value,
}: {
    functionName: string;
    argumentName: string;
    requirement: string;
    value: unknown;
}): RangeError {
    return new RangeError(
        formatExpectedError(functionName, argumentName, requirement, value),
    );
}
