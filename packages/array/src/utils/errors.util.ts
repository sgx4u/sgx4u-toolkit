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
 * Throws when `value` is present and is not one of `choices`.
 *
 * An absent value is left for the caller to replace with a default.
 *
 * @throws {@link RangeError} When `value` is not one of `choices`.
 */
export function assertChoice({
    functionName,
    name,
    value,
    choices,
}: {
    functionName: string;
    name: string;
    value: unknown;
    choices: readonly string[];
}): void {
    if (value === undefined) return;
    if (typeof value !== "string" || !choices.includes(value)) {
        throw rangeError({
            functionName,
            name,
            requirement: choiceList(choices),
            received: value,
        });
    }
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

/** Joins quoted option names for an error message. */
export function choiceList(choices: readonly string[]): string {
    const quoted = choices.map((choice) => `"${choice}"`);
    if (quoted.length === 2) return `${quoted[0]} or ${quoted[1]}`;

    const lastChoice = quoted[quoted.length - 1];
    return `${quoted.slice(0, -1).join(", ")}, or ${lastChoice}`;
}
