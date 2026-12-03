/**
 * Returns whether `text` is already one JSON value, including surrounding
 * whitespace that `JSON.parse` accepts.
 */
export function isStrictJSON(text: string): boolean {
    try {
        JSON.parse(text);
        return true;
    } catch {
        return false;
    }
}
