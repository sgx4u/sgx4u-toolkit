/**
 * Reports whether `value` is text that `JSON.parse` accepts.
 *
 * `null`, numbers, and strings are JSON values, so `"null"`, `"123"`, and
 * `"\\"a\\""` return `true`. An empty string and a parse error return
 * `false`. The function does not throw for those inputs. A non-string
 * returns `false`. The input is not changed.
 */
export function isJSON(value: unknown): boolean {
    if (typeof value !== "string") return false;

    try {
        JSON.parse(value);
        return true;
    } catch {
        return false;
    }
}
