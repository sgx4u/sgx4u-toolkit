/**
 * Reports whether `value` is a MongoDB ObjectId.
 *
 * An ObjectId is 24 hexadecimal characters. Matching is case-insensitive.
 * A non-string returns `false`. The input is not changed.
 */
export function isMongoObjectId(value: unknown): boolean {
    return typeof value === "string" && /^[0-9A-Fa-f]{24}$/u.test(value);
}
