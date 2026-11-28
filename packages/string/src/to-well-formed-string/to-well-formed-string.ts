/**
 * Replaces lone surrogates the way `String.prototype.toWellFormed` does.
 *
 * A well-formed string is returned unchanged. The input is not changed.
 *
 * @returns The well-formed string, or `undefined` when `value` is not a string.
 */
export function toWellFormedString(value: unknown): string | undefined {
    if (typeof value !== "string") return undefined;

    return value.toWellFormed();
}
