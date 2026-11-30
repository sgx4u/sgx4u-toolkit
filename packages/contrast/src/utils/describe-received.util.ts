/**
 * A short label for `value` inside an error message.
 *
 * The label is a type name for objects, so building the message cannot throw.
 */
export function describeReceived(value: unknown): string {
    if (typeof value === "bigint") return `${value}n`;
    if (typeof value === "symbol") return value.toString();

    if (
        value !== null &&
        (typeof value === "object" || typeof value === "function")
    ) {
        return Object.prototype.toString.call(value);
    }

    return String(value);
}
