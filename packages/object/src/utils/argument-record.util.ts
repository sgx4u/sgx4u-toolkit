/**
 * Reads a flat argument object.
 *
 * `null`, `undefined`, arrays, and other non-objects return `undefined` so
 * the caller can treat them as invalid input.
 */
export function readArgumentRecord<ArgumentRecord extends object>(
    input: unknown,
): ArgumentRecord | undefined {
    if (input === null || input === undefined) return undefined;
    if (typeof input !== "object" || Array.isArray(input)) return undefined;

    return input as ArgumentRecord;
}
