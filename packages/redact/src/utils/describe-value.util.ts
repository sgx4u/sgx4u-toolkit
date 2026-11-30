/** Short text for an error message: strings are quoted, other values show their type. */
export function describeValue(value: unknown): string {
    if (typeof value === "string") return JSON.stringify(value);
    if (value === null) return "null";
    if (Array.isArray(value)) return "an array";
    return typeof value;
}
