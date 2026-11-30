import { formatExpectedError } from "@sgx4u/internal";

/**
 * @param requirement - What the argument must be, without a leading "to be".
 */
export function typeError({
    functionName,
    name,
    requirement,
    received,
}: {
    functionName: string;
    name: string;
    requirement: string;
    received: unknown;
}): TypeError {
    return new TypeError(
        formatExpectedError(functionName, name, requirement, received),
    );
}

/**
 * @param requirement - What the argument must be, without a leading "to be".
 */
export function rangeError({
    functionName,
    name,
    requirement,
    received,
}: {
    functionName: string;
    name: string;
    requirement: string;
    received: unknown;
}): RangeError {
    return new RangeError(
        formatExpectedError(functionName, name, requirement, received),
    );
}
