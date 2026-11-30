/**
 * A short rendering of `value` for an error message.
 *
 * Strings are JSON-quoted. Everything else uses a compact literal or the
 * object tag, so the message names what the caller passed.
 *
 * @returns Text that can follow `received`.
 */
export function describeReceived(value: unknown): string {
    if (typeof value === "string") return JSON.stringify(value);
    if (typeof value === "bigint") return `${value}n`;
    if (typeof value === "symbol") return value.toString();
    if (
        value === undefined ||
        value === null ||
        typeof value === "number" ||
        typeof value === "boolean"
    ) {
        return String(value);
    }

    return Object.prototype.toString.call(value);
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
