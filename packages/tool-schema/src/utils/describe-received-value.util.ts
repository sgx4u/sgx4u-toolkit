/**
 * A short label for `value` inside an error message.
 *
 * Strings are quoted. Objects use their `Object.prototype.toString` tag so
 * building the message cannot throw.
 */
export function describeReceivedValue(value: unknown): string {
    if (typeof value === "string") return JSON.stringify(value);
    if (typeof value === "bigint") return `${value}n`;
    if (typeof value === "symbol") return value.toString();
    if (value === null) return "null";
    if (typeof value === "object" || typeof value === "function") {
        return Object.prototype.toString.call(value);
    }
    return String(value);
}
