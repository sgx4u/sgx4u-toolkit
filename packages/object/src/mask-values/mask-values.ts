import {
    defaultMaskText,
    defaultPathDelimiter,
    pathStyleValues,
} from "../constants/object-options.constants.js";
import type { PathSegmentType } from "../types/path.type.js";
import {
    readChoice,
    readPathDelimiter,
} from "../utils/describe-received.util.js";
import { readPathSegments, setPathSegments } from "../utils/path-edit.util.js";
import { resolvePathSegments } from "../utils/path-text.util.js";
import { isObjectLikeValue } from "../utils/value-kind.util.js";
import type { MaskValuesParamsType } from "./mask-values.type.js";

/**
 * Returns a copy of `object` with the listed paths replaced.
 *
 * A path is written only when `readPathSegments` finds it. Missing paths are
 * ignored. Unchanged parts keep their references. The input is not mutated.
 * A value that is not object-like returns `undefined`.
 *
 * @throws {RangeError} When `pathStyle` or `pathDelimiter` is invalid.
 */
export function maskValues(params: MaskValuesParamsType): unknown {
    if (!isObjectLikeValue(params.object)) return undefined;
    const pathStyle = readChoice({
        value: params.pathStyle,
        name: "pathStyle",
        allowed: pathStyleValues,
        fallback: "dot",
    });
    const pathDelimiter = readPathDelimiter({
        value: params.pathDelimiter,
        fallback: defaultPathDelimiter,
    });
    const replaceWith =
        params.replaceWith === undefined ? defaultMaskText : params.replaceWith;
    const paths = Array.isArray(params.paths) ? params.paths : [];
    let current: unknown = params.object;
    for (const path of paths) {
        const segments = resolvePathSegments({
            path,
            pathStyle,
            pathDelimiter,
        });
        if (segments === undefined) {
            continue;
        }
        current = maskFoundPath({ current, segments, replaceWith });
    }
    return current;
}

/**
 * Replaces `segments` when that path exists.
 *
 * @param segments - A path that already parsed.
 * @returns The edited value, or `current` when the path is missing.
 */
function maskFoundPath({
    current,
    segments,
    replaceWith,
}: {
    current: unknown;
    segments: readonly PathSegmentType[];
    replaceWith: unknown;
}): unknown {
    const lookup = readPathSegments({
        root: current,
        segments,
        inherited: false,
        prototypeKeys: "skip",
    });
    if (!lookup.found) return current;
    return setPathSegments({
        root: current,
        segments,
        value: replaceWith,
        prototypeKeys: "skip",
    }).result;
}
