/** True when `text` is empty or contains only whitespace. */
export function isWhitespaceOnly(text: string): boolean {
    return text.trim().length === 0;
}
