/**
 * A short rendering of `value` for an error message.
 *
 * Strings are JSON-quoted. Other values use a readable type name so
 * building the message cannot throw.
 *
 * @returns Text that can follow `received`.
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
 * Formats allowed string values the way option errors list them.
 *
 * @param allowed - Legal values, already in display order. Every option list has at least two.
 * @returns A phrase such as `"dot" or "json-pointer"`.
 */
export function formatAllowedList(allowed: readonly string[]): string {
    const quoted = allowed.map((value) => `"${value}"`);
    if (quoted.length === 2) return `${quoted[0]} or ${quoted[1]}`;

    const leading = quoted.slice(0, -1).join(", ");
    return `${leading}, or ${quoted[quoted.length - 1]}`;
}

/**
 * Throws when `value` is not a function.
 *
 * @param name - The parameter name, without backticks.
 * @throws {@link TypeError} When `value` is not a function.
 */
export function assertFunction({
    value,
    name,
}: {
    value: unknown;
    name: string;
}): (...argumentList: never[]) => unknown {
    if (typeof value !== "function") {
        throw new TypeError(
            `\`${name}\` must be a function; received ${describeReceived(value)}.`,
        );
    }

    return value as (...argumentList: never[]) => unknown;
}

/**
 * Reads a string option, or throws when the value is not one of `allowed`.
 *
 * `undefined` selects `fallback`.
 *
 * @param name - The parameter name, without backticks.
 * @param fallback - Value used when `value` is omitted.
 * @throws {@link RangeError} When `value` is present and not one of `allowed`.
 */
export function readChoice<Choice extends string>({
    value,
    name,
    allowed,
    fallback,
}: {
    value: unknown;
    name: string;
    allowed: readonly Choice[];
    fallback: Choice;
}): Choice {
    if (value === undefined) return fallback;

    const choice =
        typeof value === "string" ? findChoice({ allowed, value }) : undefined;
    if (choice !== undefined) return choice;

    throw new RangeError(
        `\`${name}\` must be ${formatAllowedList(allowed)}; received ${describeReceived(value)}.`,
    );
}

/**
 * Reads a string option for a predicate.
 *
 * An unknown value returns `undefined` so `is*` and `has*` can return
 * `false` without throwing.
 *
 * @param fallback - Value used when `value` is omitted.
 * @returns The selected value, or `undefined` when `value` is not allowed.
 */
export function readChoiceOrSkip<Choice extends string>({
    value,
    allowed,
    fallback,
}: {
    value: unknown;
    allowed: readonly Choice[];
    fallback: Choice;
}): Choice | undefined {
    if (value === undefined) return fallback;

    return typeof value === "string"
        ? findChoice({ allowed, value })
        : undefined;
}

/**
 * Reads `pathDelimiter`.
 *
 * @param fallback - Value used when `value` is omitted.
 * @returns A non-empty string.
 * @throws {@link RangeError} When `value` is present and is not a non-empty string.
 */
export function readPathDelimiter({
    value,
    fallback,
}: {
    value: unknown;
    fallback: string;
}): string {
    if (value === undefined) return fallback;
    if (typeof value === "string" && value.length > 0) return value;

    throw new RangeError(
        `\`pathDelimiter\` must be a non-empty string; received ${describeReceived(value)}.`,
    );
}

/**
 * Finds `value` in `allowed`.
 *
 * @returns The matching member, or `undefined` when `value` is not one.
 */
function findChoice<Choice extends string>({
    allowed,
    value,
}: {
    allowed: readonly Choice[];
    value: string;
}): Choice | undefined {
    return allowed.find((candidate) => candidate === value);
}
