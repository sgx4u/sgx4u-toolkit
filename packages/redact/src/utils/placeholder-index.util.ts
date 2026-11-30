/** Placeholders grouped by their first character, longest first in each group. */
export interface PlaceholderIndexType {
    placeholdersByFirstCharacter: Map<string, string[]>;
    longestPlaceholderLength: number;
}

/** Groups placeholders so a scan only compares those that can start at a position. */
export function indexPlaceholders(
    placeholders: readonly string[],
): PlaceholderIndexType {
    const placeholdersByFirstCharacter = new Map<string, string[]>();
    let longestPlaceholderLength = 0;

    for (const placeholder of placeholders) {
        const firstCharacter = placeholder.charAt(0);
        const group = placeholdersByFirstCharacter.get(firstCharacter) ?? [];
        group.push(placeholder);
        placeholdersByFirstCharacter.set(firstCharacter, group);
        longestPlaceholderLength = Math.max(
            longestPlaceholderLength,
            placeholder.length,
        );
    }
    for (const group of placeholdersByFirstCharacter.values()) {
        group.sort((first, second) => second.length - first.length);
    }

    return { placeholdersByFirstCharacter, longestPlaceholderLength };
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
    const group = index.placeholdersByFirstCharacter.get(text.charAt(position));
    return group?.find((placeholder) => text.startsWith(placeholder, position));
}
