import { describeReceived } from "@sgx4u/internal";

/**
 * @param requirement - What the argument must be, without a leading "must be".
 */
export function typeError({
    name,
    requirement,
    received,
}: {
    name: string;
    requirement: string;
    received: unknown;
}): TypeError {
    return new TypeError(
        `\`${name}\` must be ${requirement}; received ${describeReceived(received)}.`,
    );
}

/**
 * @param requirement - What the argument must be, without a leading "must be".
 */
export function rangeError({
    name,
    requirement,
    received,
}: {
    name: string;
    requirement: string;
    received: unknown;
}): RangeError {
    return new RangeError(
        `\`${name}\` must be ${requirement}; received ${describeReceived(received)}.`,
    );
}
