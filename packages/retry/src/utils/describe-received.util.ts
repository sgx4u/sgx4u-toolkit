/**
 * Text for the value that caused a thrown error.
 *
 * Numbers, booleans, `null`, and `undefined` use their ordinary spelling.
 * Strings are quoted. Other values use a short kind name so the message
 * stays one sentence.
 */
export function describeReceived(value: unknown): string {
    if (value === null) return "null";
    if (value === undefined) return "undefined";
    if (typeof value === "string") return JSON.stringify(value);
    if (typeof value === "bigint") return `${value}n`;
    if (typeof value === "number" || typeof value === "boolean") {
        return String(value);
    }

    if (typeof value === "symbol") return value.toString();
    if (typeof value === "function") return "a function";
    if (Array.isArray(value)) return "an array";

    return Object.prototype.toString.call(value);
}
