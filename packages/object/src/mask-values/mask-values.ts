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
import type { MaskValuesArgumentsType } from "./mask-values.type.js";

/**
 * Returns a copy of `object` with the listed paths replaced.
 *
 * A path is written only when `readPathSegments` finds it. Missing paths are
 * ignored. Unchanged parts keep their references. The input is not mutated.
 * A value that is not object-like returns `undefined`.
 *
 * @throws {@link RangeError} When `pathStyle` or `pathDelimiter` is invalid.
 */
export function maskValues(
    maskValuesArguments: MaskValuesArgumentsType,
): unknown {
    if (!isObjectLikeValue(maskValuesArguments.object)) return undefined;

    const pathStyle = readChoice({
        value: maskValuesArguments.pathStyle,
        name: "pathStyle",
        allowed: pathStyleValues,
        fallback: "dot",
    });
    const pathDelimiter = readPathDelimiter({
        value: maskValuesArguments.pathDelimiter,
        fallback: defaultPathDelimiter,
    });
    const replaceWith =
        maskValuesArguments.replaceWith === undefined
            ? defaultMaskText
            : maskValuesArguments.replaceWith;
    const paths = Array.isArray(maskValuesArguments.paths)
        ? maskValuesArguments.paths
        : [];
    let current: unknown = maskValuesArguments.object;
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
