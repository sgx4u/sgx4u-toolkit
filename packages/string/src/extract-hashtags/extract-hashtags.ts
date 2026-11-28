/**
 * Finds hashtags in `value`.
 *
 * A hashtag is `#` plus letters or digits. The `#` is included in the
 * result. A second `#` in `##tag` does not start a tag. Matches are
 * returned in order and do not share a span. An input with no hashtag
 * returns an empty array. A non-string returns `undefined`. The input
 * is not changed.
 */
export function extractHashtags(value: unknown): string[] | undefined {
    if (typeof value !== "string") return undefined;

    const results: string[] = [];
    for (const match of value.matchAll(/(?<!#)#([\p{L}\p{N}]+)/gu)) {
        results.push(`#${match[1]}`);
    }

    return results;
}
