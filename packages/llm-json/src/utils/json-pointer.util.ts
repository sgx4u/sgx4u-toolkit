/** Joins pointer segments. An empty list is the root pointer `""`. */
export function joinJsonPointer(segments: readonly string[]): string {
    if (segments.length === 0) return "";
    let pointer = "";
    for (const segment of segments) {
        pointer += `/${escapeJsonPointerSegment(segment)}`;
    }
    return pointer;
}

/** Escapes one JSON Pointer segment the way RFC 6901 requires. */
export function escapeJsonPointerSegment(segment: string): string {
    return segment.replaceAll("~", "~0").replaceAll("/", "~1");
}
