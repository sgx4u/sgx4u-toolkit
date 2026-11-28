/**
 * Copies `words` without repeating a string that already appeared.
 *
 * The first spelling wins. The input array is left unchanged.
 */
export function uniqueStrings(words: readonly string[]): string[] {
    return [...new Set(words)];
}
