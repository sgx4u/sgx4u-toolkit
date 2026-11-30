/**
 * A short label for `value` inside an error message.
 *
 * Strings are quoted. Other values use a readable type name so building
 * the message cannot throw.
 */
export function describeReceived(value: unknown): string {
    if (typeof value === "string") return JSON.stringify(value);
    if (typeof value === "bigint") return `${value}n`;
    if (typeof value === "symbol") return value.toString();
    if (typeof value === "function") return describeFunction(value);
    if (value === null || typeof value !== "object") return String(value);

    return describeObject(value);
}

/** Uses the function's name when a getter or proxy does not throw. */
function describeFunction(value: { readonly name: unknown }): string {
    try {
        const name = value.name;
        if (typeof name === "string" && name !== "") {
            return `a function named ${name}`;
        }
    } catch {
        // A throwing `name` getter must not break the error message.
    }

    return "a function";
}

function describeObject(value: object): string {
    try {
        if (Array.isArray(value)) {
            return `an array of length ${value.length}`;
        }
    } catch {
        return "an object";
    }

    try {
        const prototype = Object.getPrototypeOf(value);
        if (prototype === null || prototype === Object.prototype) {
            return "an object";
        }
    } catch {
        // A revoked proxy may still have a constructor name or tag.
    }

    try {
        const constructorName = value.constructor?.name;
        if (
            typeof constructorName === "string" &&
            constructorName !== "" &&
            constructorName !== "Object"
        ) {
            return withIndefiniteArticle(constructorName);
        }
    } catch {
        // A throwing `constructor` getter is not a useful type name.
    }

    try {
        const tag = (value as { [Symbol.toStringTag]?: unknown })[
            Symbol.toStringTag
        ];
        if (typeof tag === "string" && tag !== "") {
            return withIndefiniteArticle(tag);
        }
    } catch {
        // A throwing `toStringTag` getter is not a useful type name.
    }

    return "an object";
}

/**
 * Chooses `a` or `an` from the first letter, not from pronunciation,
 * so `Error` is `an Error` and `Uint8Array` is `an Uint8Array`.
 */
function withIndefiniteArticle(name: string): string {
    const firstLetter = name.charAt(0);
    if ("AEIOUaeiou".includes(firstLetter)) {
        return `an ${name}`;
    }

    return `a ${name}`;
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
