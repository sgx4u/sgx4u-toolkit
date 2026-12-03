/**
 * Joins quoted values as `"a", "b", or "c"` for a type-error expected clause.
 */
export function quotedList(values: readonly string[]): string {
    const quoted = values.map((value) => JSON.stringify(value));

    return `${quoted.slice(0, -1).join(", ")}, or ${quoted.slice(-1).join("")}`;
}
