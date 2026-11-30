import { describeReceived } from "@sgx4u/internal";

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

/** Joins quoted option names for an error message. */
export function choiceList(choices: readonly string[]): string {
    const quoted = choices.map((choice) => `"${choice}"`);
    if (quoted.length === 2) return `${quoted[0]} or ${quoted[1]}`;

    const lastChoice = quoted[quoted.length - 1];
    return `${quoted.slice(0, -1).join(", ")}, or ${lastChoice}`;
}

/**
 * Throws when `value` is present and is not one of `choices`.
 *
 * An absent value is left for the caller to replace with a default.
 *
 * @throws {@link RangeError} When `value` is not one of `choices`.
 */
export function assertChoice({
    name,
    value,
    choices,
}: {
    name: string;
    value: unknown;
    choices: readonly string[];
}): void {
    if (value === undefined) return;
    if (typeof value !== "string" || !choices.includes(value)) {
        throw rangeError({
            name,
            requirement: choiceList(choices),
            received: value,
        });
    }
}
