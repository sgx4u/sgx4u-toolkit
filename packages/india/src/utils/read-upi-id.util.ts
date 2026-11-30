const upiIdPattern = /^[A-Za-z0-9._-]{2,256}@[A-Za-z]{2,64}$/;

/**
 * Returns the trimmed UPI ID, or `undefined` when `value` does not match
 * the lenient shape. The result keeps the caller's letter case.
 */
export function readUPIID(value: unknown): string | undefined {
    if (typeof value !== "string") return undefined;

    const trimmed = value.trim();
    if (!upiIdPattern.test(trimmed)) return undefined;

    return trimmed;
}
