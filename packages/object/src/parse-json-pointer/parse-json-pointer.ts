import type { PathSegmentType } from "../types/path.type.js";
import { parseJSONPointerText } from "../utils/path-text.util.js";

/**
 * Parses an RFC 6901 JSON Pointer into path segments.
 *
 * `""` is the whole document and returns an empty array. Any other pointer
 * must start with `/`. `~1` is `/` and `~0` is `~`. An illegal escape returns
 * `undefined`. The `-` token stays a string so an array append can see it.
 * Canonical array indexes become numbers. A value that is not a string
 * returns `undefined`.
 *
 * @param pointer - Pointer text. Any other value returns `undefined`.
 */
export function parseJSONPointer(
    pointer: unknown,
): PathSegmentType[] | undefined {
    if (typeof pointer !== "string") return undefined;

    return parseJSONPointerText(pointer);
}
