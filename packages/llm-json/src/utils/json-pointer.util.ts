/** Escapes one JSON Pointer segment the way RFC 6901 requires. */
export function escapeJSONPointerSegment(segment: string): string {
    return segment.replaceAll("~", "~0").replaceAll("/", "~1");
}

/** Joins pointer segments. An empty list is the root pointer `""`. */
export function joinJSONPointer(segments: readonly string[]): string {
    if (segments.length === 0) return "";
    let pointer = "";
    for (const segment of segments) {
        pointer += `/${escapeJSONPointerSegment(segment)}`;
    }
    return pointer;
}
