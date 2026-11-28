/**
 * Reports whether every code point in `value` is in the range 0 through 127.
 *
 * A non-string returns `false`. The input is not changed.
 */
export function isASCII(value: unknown): boolean {
    if (typeof value !== "string") return false;

    for (let index = 0; index < value.length; index += 1) {
        if (value.charCodeAt(index) > 127) return false;
    }

    return true;
}
