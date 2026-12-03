import {
    defaultMaskText,
    defaultPathDelimiter,
    pathStyleValues,
} from "../constants/object-options.constants.js";
import type { PathSegmentType } from "../types/path.type.js";
import { readArgumentRecord } from "../utils/argument-record.util.js";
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
 * A missing or non-object arguments value returns `undefined`.
 *
 * @throws {@link RangeError} When `pathStyle` or `pathDelimiter` is invalid.
 */
export function maskValues(
    maskValuesArguments: MaskValuesArgumentsType,
): unknown {
    const resolved =
        readArgumentRecord<MaskValuesArgumentsType>(maskValuesArguments);
    if (resolved === undefined) return undefined;

    if (!isObjectLikeValue(resolved.object)) return undefined;

    const pathStyle = readChoice({
        functionName: "maskValues",
        value: resolved.pathStyle,
        name: "pathStyle",
        allowed: pathStyleValues,
        fallback: "dot",
    });
    const pathDelimiter = readPathDelimiter({
        functionName: "maskValues",
        value: resolved.pathDelimiter,
        fallback: defaultPathDelimiter,
    });
    const replaceWith =
        resolved.replaceWith === undefined
            ? defaultMaskText
            : resolved.replaceWith;
    const paths = Array.isArray(resolved.paths) ? resolved.paths : [];
    let current: unknown = resolved.object;
    const owned = new WeakSet<object>();
    for (const path of paths) {
        const segments = resolvePathSegments({
            path,
            pathStyle,
            pathDelimiter,
        });
        if (segments === undefined) {
            continue;
        }
        current = maskFoundPath({ current, segments, replaceWith, owned });
    }

    return current;
}

/**
 * Replaces `segments` when that path exists.
 *
 * @param segments - A path that already parsed.
 * @param owned - Containers this call already copied, which are edited in place.
 * @returns The edited value, or `current` when the path is missing.
 */
function maskFoundPath({
    current,
    segments,
    replaceWith,
    owned,
}: {
    current: unknown;
    segments: readonly PathSegmentType[];
    replaceWith: unknown;
    owned: WeakSet<object>;
}): unknown {
    const lookup = readPathSegments({
        root: current,
        segments,
        inherited: false,
        prototypeKeys: "skip",
    });
    if (!lookup.found) return current;

    return setPathSegments({
        functionName: "maskValues",
        root: current,
        segments,
        value: replaceWith,
        prototypeKeys: "skip",
        owned,
    }).result;
}
