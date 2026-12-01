import { formatExpectedError } from "@sgx4u/internal";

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
    functionName,
}: {
    value: unknown;
    name: string;
    functionName: string;
}): (...argumentList: never[]) => unknown {
    if (typeof value !== "function") {
        throw new TypeError(
            formatExpectedError(functionName, name, "a function", value),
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
    functionName,
}: {
    value: unknown;
    name: string;
    allowed: readonly Choice[];
    fallback: Choice;
    functionName: string;
}): Choice {
    if (value === undefined) return fallback;

    const choice =
        typeof value === "string" ? findChoice({ allowed, value }) : undefined;
    if (choice !== undefined) return choice;

    throw new RangeError(
        formatExpectedError(
            functionName,
            name,
            formatAllowedList(allowed),
            value,
        ),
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
    functionName,
    name = "pathDelimiter",
}: {
    value: unknown;
    fallback: string;
    functionName: string;
    name?: string;
}): string {
    if (value === undefined) return fallback;
    if (typeof value === "string" && value.length > 0) return value;

    throw new RangeError(
        formatExpectedError(functionName, name, "a non-empty string", value),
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
