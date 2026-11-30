/** Known placeholders arranged for lookups that stay fast as the vault grows. */
export interface PlaceholderIndexType {
    placeholders: ReadonlySet<string>;
    /** Distinct placeholder lengths per first character, longest first. */
    lengthsByFirstCharacter: ReadonlyMap<string, readonly number[]>;
    /** Sorted by code unit, for prefix searches. */
    sortedPlaceholders: readonly string[];
    longestPlaceholderLength: number;
}

/** Indexes placeholders so a scan never compares against every one of them. */
export function indexPlaceholders(
    placeholders: readonly string[],
): PlaceholderIndexType {
    const lengthsByFirstCharacter = new Map<string, number[]>();
    let longestPlaceholderLength = 0;

    for (const placeholder of placeholders) {
        const firstCharacter = placeholder.charAt(0);
        const lengths = lengthsByFirstCharacter.get(firstCharacter) ?? [];
        if (!lengths.includes(placeholder.length)) {
            lengths.push(placeholder.length);
        }
        lengthsByFirstCharacter.set(firstCharacter, lengths);
        longestPlaceholderLength = Math.max(
            longestPlaceholderLength,
            placeholder.length,
        );
    }
    for (const lengths of lengthsByFirstCharacter.values()) {
        lengths.sort((first, second) => second - first);
    }

    return {
        placeholders: new Set(placeholders),
        lengthsByFirstCharacter,
        sortedPlaceholders: [...placeholders].sort(),
        longestPlaceholderLength,
    };
}

/**
 * Returns the longest placeholder that starts at `position`, or
 * `undefined`. Placeholders are compared as plain text, never as patterns.
 */
export function findPlaceholderAt({
    index,
    text,
    position,
}: {
    index: PlaceholderIndexType;
    text: string;
    position: number;
}): string | undefined {
    const lengths = index.lengthsByFirstCharacter.get(text.charAt(position));
    if (lengths === undefined) return undefined;

    for (const length of lengths) {
        const candidate = text.slice(position, position + length);
        if (candidate.length === length && index.placeholders.has(candidate)) {
            return candidate;
        }
    }
    return undefined;
}

/** Whether `text` is the start of at least one placeholder. */
export function isPlaceholderPrefix({
    index,
    text,
}: {
    index: PlaceholderIndexType;
    text: string;
}): boolean {
    const { sortedPlaceholders } = index;
    let low = 0;
    let high = sortedPlaceholders.length;
    while (low < high) {
        const middle = (low + high) >>> 1;
        if ((sortedPlaceholders[middle] as string) < text) low = middle + 1;
        else high = middle;
    }
    return sortedPlaceholders[low]?.startsWith(text) ?? false;
}
