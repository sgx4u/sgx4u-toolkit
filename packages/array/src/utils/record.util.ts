/**
 * Sets an own enumerable property on `target`.
 *
 * Bracket assignment uses the inherited `__proto__` setter. That setter
 * replaces the prototype and does not store the key, so a group or count
 * named `__proto__` would be missing from the result.
 */
export function assignOwnProperty({
    target,
    key,
    value,
}: {
    target: object;
    key: string;
    value: unknown;
}): void {
    if (key === "__proto__") {
        Object.defineProperty(target, key, {
            value,
            writable: true,
            enumerable: true,
            configurable: true,
        });
        return;
    }

    (target as Record<string, unknown>)[key] = value;
}
