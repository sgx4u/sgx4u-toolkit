import {
    defaultPathDelimiter,
    pathStyleValues,
} from "../constants/object-options.constants.js";
import { readArgumentRecord } from "../utils/argument-record.util.js";
import {
    readChoice,
    readPathDelimiter,
} from "../utils/describe-received.util.js";
import {
    formatDotPathText,
    formatJSONPointerText,
} from "../utils/path-text.util.js";
import type { FormatObjectPathArgumentsType } from "./format-object-path.type.js";

/**
 * Formats segments as a dot path or a JSON Pointer.
 *
 * This is the inverse of `parseObjectPath` for segments that function
 * produces. A number is written as `[n]` in a dot path and as a decimal
 * token in a pointer. String segments escape the delimiter. The segment
 * array is not mutated.
 *
 * A non-array `segments` returns `undefined`. A segment that is not a
 * string or a finite number returns `undefined`.
 *
 * A missing or non-object arguments value returns `undefined`.
 *
 * @returns The path text, or `undefined` when the segments cannot be formatted.
 * @throws {@link RangeError} When `pathStyle` is unknown or `pathDelimiter` is empty.
 */
export function formatObjectPath(
    formatObjectPathArguments: FormatObjectPathArgumentsType,
): string | undefined {
    const resolved = readArgumentRecord<FormatObjectPathArgumentsType>(
        formatObjectPathArguments,
    );
    if (resolved === undefined) return undefined;

    if (!Array.isArray(resolved.segments)) return undefined;

    const pathStyle = readChoice({
        functionName: "formatObjectPath",
        value: resolved.pathStyle,
        name: "pathStyle",
        allowed: pathStyleValues,
        fallback: "dot",
    });
    const pathDelimiter = readPathDelimiter({
        functionName: "formatObjectPath",
        value: resolved.pathDelimiter,
        fallback: defaultPathDelimiter,
    });
    if (pathStyle === "json-pointer") {
        return formatJSONPointerText(resolved.segments);
    }

    return formatDotPathText({
        segments: resolved.segments,
        delimiter: pathDelimiter,
    });
}
