import type {
    ObjectPathType,
    PathSegmentType,
    PathStyleType,
} from "../types/path.type.js";

/**
 * A canonical array index written as text.
 *
 * `"0"` and `"12"` qualify. `"01"`, `"-1"`, and `""` do not.
 *
 * @returns The index, or `undefined` when the text is not a canonical index.
 */
export function canonicalInteger(text: string): number | undefined {
    if (!/^(0|[1-9]\d*)$/.test(text)) return undefined;

    const value = Number(text);
    if (!Number.isSafeInteger(value)) return undefined;

    return value;
}

/**
 * The array index named by `segment`, when it is a canonical index.
 *
 * @returns The index, or `undefined` when the segment does not address an array index.
 */
export function arrayIndexFromSegment(
    segment: PathSegmentType,
): number | undefined {
    if (typeof segment === "number") {
        if (Number.isSafeInteger(segment) && segment >= 0) return segment;

        return undefined;
    }

    return canonicalInteger(segment);
}

/**
 * Parses a dot path.
 *
 * A backslash escapes the delimiter, `\`, `[`, and `]`. Bracket text is one
 * segment. Canonical integers become numbers. An illegal escape or an empty
 * dotted segment returns `undefined`. An empty string is the empty path.
 *
 * @param delimiter - The separator. It must be non-empty.
 */
export function parseDotPathText({
    path,
    delimiter,
}: {
    path: string;
    delimiter: string;
}): PathSegmentType[] | undefined {
    if (path.length === 0) return [];

    const segments: PathSegmentType[] = [];
    let buffer = "";
    for (let index = 0; index < path.length; index += 1) {
        const character = path.charAt(index);
        if (character === "\\") {
            const escaped = path[index + 1];
            if (escaped === undefined) return undefined;

            buffer += escaped;
            index += 1;
            continue;
        }

        if (character === "[") {
            if (buffer.length > 0) {
                segments.push(normalizeSegment(buffer));
                buffer = "";
            }

            const bracket = readBracket({ path, openingIndex: index });
            if (bracket === undefined) return undefined;

            segments.push(bracket.segment);
            index = bracket.nextIndex;
            continue;
        }

        if (character === "]") return undefined;
        if (path.startsWith(delimiter, index)) {
            if (buffer.length === 0) {
                // `a[0].b` has an empty buffer after the bracket. A leading
                // delimiter, or a delimiter that does not follow `]`, is empty.
                if (segments.length === 0 || path[index - 1] !== "]") {
                    return undefined;
                }
            } else {
                segments.push(normalizeSegment(buffer));
                buffer = "";
            }
            index += delimiter.length - 1;
            continue;
        }
        buffer += character;
    }

    if (buffer.length === 0) {
        if (segments.length > 0 && path.endsWith("]")) return segments;

        return undefined;
    }

    segments.push(normalizeSegment(buffer));
    return segments;
}

/**
 * Parses an RFC 6901 JSON Pointer.
 *
 * `""` is the whole document. Any other pointer starts with `/`. `~1` is `/`
 * and `~0` is `~`. An illegal escape returns `undefined`. The `-` token stays
 * a string. Canonical integers become numbers.
 *
 * @returns The segments, or `undefined` when the text is not a pointer.
 */
export function parseJSONPointerText(
    pointer: string,
): PathSegmentType[] | undefined {
    if (pointer.length === 0) return [];
    if (!pointer.startsWith("/")) return undefined;

    const tokens = pointer.split("/");
    const segments: PathSegmentType[] = [];
    for (const token of tokens.slice(1)) {
        const decoded = decodePointerToken(token);
        if (decoded === undefined) return undefined;
        if (decoded === "-") {
            segments.push(decoded);
            continue;
        }

        segments.push(normalizeSegment(decoded));
    }

    return segments;
}

/**
 * Formats segments as a dot path.
 *
 * Numbers are written as `[n]`. String segments escape the delimiter and
 * brackets. An empty string segment is written as `[]`, because an empty
 * dotted segment is not a legal path.
 *
 * @returns The path text, or `undefined` when a segment is not a string or finite number.
 */
export function formatDotPathText({
    segments,
    delimiter,
}: {
    segments: readonly PathSegmentType[];
    delimiter: string;
}): string | undefined {
    let result = "";
    for (const segment of segments) {
        if (typeof segment === "number") {
            if (!Number.isFinite(segment)) return undefined;

            result += `[${segment}]`;
            continue;
        }

        if (typeof segment !== "string") return undefined;

        if (segment.length === 0) {
            result += "[]";
            continue;
        }

        if (result.length > 0) {
            result += delimiter;
        }
        result += escapeDotSegment({ segment, delimiter });
    }

    return result;
}

/**
 * Formats segments as an RFC 6901 JSON Pointer.
 *
 * @returns The pointer, or `undefined` when a segment is not a string or finite number.
 */
export function formatJSONPointerText(
    segments: readonly PathSegmentType[],
): string | undefined {
    let result = "";
    for (const segment of segments) {
        if (typeof segment === "number") {
            if (!Number.isFinite(segment)) return undefined;
        } else if (typeof segment !== "string") return undefined;
        result += `/${escapePointerToken(String(segment))}`;
    }

    return result;
}

/**
 * Turns `path` into segments.
 *
 * Array paths are copied and not parsed. A number is one segment.
 *
 * @returns The segments, or `undefined` when a string path is illegal.
 */
export function resolvePathSegments({
    path,
    pathStyle,
    pathDelimiter,
}: {
    path: ObjectPathType;
    pathStyle: PathStyleType;
    pathDelimiter: string;
}): PathSegmentType[] | undefined {
    if (typeof path === "number") return [path];
    if (typeof path === "string") {
        if (pathStyle === "json-pointer") return parseJSONPointerText(path);

        return parseDotPathText({ path, delimiter: pathDelimiter });
    }

    if (Array.isArray(path)) {
        const segments: PathSegmentType[] = [];
        for (const segment of path) {
            if (typeof segment === "string") {
                segments.push(segment);
                continue;
            }

            if (typeof segment === "number" && Number.isFinite(segment)) {
                segments.push(segment);
                continue;
            }

            return undefined;
        }

        return segments;
    }

    return undefined;
}

/**
 * Canonicalizes an integer segment and leaves every other string as text.
 *
 * @returns A number when `text` is a canonical index, otherwise `text`.
 */
function normalizeSegment(text: string): PathSegmentType {
    return canonicalInteger(text) ?? text;
}

/**
 * Reads `[...]` starting at `openingIndex`.
 *
 * @returns The segment and the index of `]`, or `undefined` when the bracket is unfinished.
 */
function readBracket({
    path,
    openingIndex,
}: {
    path: string;
    openingIndex: number;
}): { segment: PathSegmentType; nextIndex: number } | undefined {
    let buffer = "";
    for (let index = openingIndex + 1; index < path.length; index += 1) {
        const character = path.charAt(index);
        if (character === "\\") {
            const escaped = path[index + 1];
            if (escaped === undefined) return undefined;

            buffer += escaped;
            index += 1;
            continue;
        }

        if (character === "]") {
            return { segment: normalizeSegment(buffer), nextIndex: index };
        }
        buffer += character;
    }

    return undefined;
}

/**
 * Decodes one JSON Pointer token.
 *
 * @returns The decoded segment, or `undefined` when a `~` is not `~0` or `~1`.
 */
function decodePointerToken(token: string): string | undefined {
    let result = "";
    for (let index = 0; index < token.length; index += 1) {
        const character = token.charAt(index);
        if (character !== "~") {
            result += character;
            continue;
        }

        const escaped = token[index + 1];
        if (escaped === "0") {
            result += "~";
            index += 1;
            continue;
        }

        if (escaped === "1") {
            result += "/";
            index += 1;
            continue;
        }

        return undefined;
    }

    return result;
}

/**
 * Escapes `~` and `/` in a pointer token.
 *
 * `~` is escaped first so an escaped slash is not escaped again.
 */
function escapePointerToken(token: string): string {
    return token.replaceAll("~", "~0").replaceAll("/", "~1");
}

/**
 * Escapes a dot-path segment.
 *
 * Every character that starts the delimiter is escaped on its own. The
 * check reads `segment` followed by `delimiter`, so a segment that ends in the
 * start of a multi-character delimiter cannot merge with the delimiter that
 * follows it. `\`, `[`, and `]` are escaped too.
 *
 * @returns Escaped key text.
 */
function escapeDotSegment({
    segment,
    delimiter,
}: {
    segment: string;
    delimiter: string;
}): string {
    const extended = segment + delimiter;
    let result = "";
    for (let index = 0; index < segment.length; index += 1) {
        const character = segment.charAt(index);
        if (
            extended.startsWith(delimiter, index) ||
            character === "\\" ||
            character === "[" ||
            character === "]"
        ) {
            result += `\\${character}`;
            continue;
        }
        result += character;
    }

    return result;
}
