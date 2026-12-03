/**
 * Returns the trimmed, uppercase `value` when it matches `pattern`.
 *
 * `pattern` must be written for uppercase ASCII and carry the `i` flag, and
 * must not carry the `u` flag. Without `u`, a letter outside ASCII never
 * matches `[A-Z]`, so the long s `ſ` and the dotless i `ı` are rejected.
 * Uppercasing first would turn them into `S` and `I` and accept them.
 * Matching before `toUpperCase` also means a rejected value is never copied.
 */
export function readAsciiCode(
    value: unknown,
    pattern: RegExp,
): string | undefined {
    if (typeof value !== "string") return undefined;

    const trimmed = value.trim();
    if (!pattern.test(trimmed)) return undefined;

    return trimmed.toUpperCase();
}
