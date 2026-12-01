import {
    defaultPathDelimiter,
    pathStyleValues,
    prototypeKeyValues,
} from "../constants/object-options.constants.js";
import { readArgumentRecord } from "../utils/argument-record.util.js";
import {
    readChoice,
    readPathDelimiter,
} from "../utils/describe-received.util.js";
import { unsetPathSegments } from "../utils/path-edit.util.js";
import { resolvePathSegments } from "../utils/path-text.util.js";
import { isObjectLikeValue } from "../utils/value-kind.util.js";
import type { UnsetPathArgumentsType } from "./unset-path.type.js";

/**
 * Returns a copy of `object` with `path` removed.
 *
 * A missing path returns the same object. An empty path does not remove the
 * root and returns the same object. The input is not mutated. Empty parent
 * objects are left in place; use `omitPaths` when those parents should
 * disappear.
 *
 * When the parent is an array and the last segment is an index, that index
 * is spliced out and later items shift left. A hole is spliced the same way.
 * An index past the end leaves the array unchanged.
 *
 * An illegal path returns `undefined`. `null`, primitives, and functions
 * return `undefined`. Dangerous keys follow `prototypeKeys`. `"throw"` raises
 * `RangeError`. `"skip"` leaves the dangerous key in place.
 *
 * A missing or non-object arguments value returns `undefined`.
 *
 * @returns The edited object, the same object when the path is already absent, or `undefined` when the input cannot be edited.
 * @throws {@link RangeError} When `pathStyle` or `prototypeKeys` is unknown, `pathDelimiter` is empty, or a dangerous key is rejected.
 */
export function unsetPath(unsetPathArguments: UnsetPathArgumentsType): unknown {
    const resolved =
        readArgumentRecord<UnsetPathArgumentsType>(unsetPathArguments);
    if (resolved === undefined) return undefined;

    const pathStyle = readChoice({
        functionName: "unsetPath",
        value: resolved.pathStyle,
        name: "pathStyle",
        allowed: pathStyleValues,
        fallback: "dot",
    });
    const prototypeKeys = readChoice({
        functionName: "unsetPath",
        value: resolved.prototypeKeys,
        name: "prototypeKeys",
        allowed: prototypeKeyValues,
        fallback: "skip",
    });
    const pathDelimiter = readPathDelimiter({
        functionName: "unsetPath",
        value: resolved.pathDelimiter,
        fallback: defaultPathDelimiter,
    });
    if (!isObjectLikeValue(resolved.object)) return undefined;

    const segments = resolvePathSegments({
        path: resolved.path,
        pathStyle,
        pathDelimiter,
    });
    if (segments === undefined) return undefined;

    return unsetPathSegments({
        functionName: "unsetPath",
        root: resolved.object,
        segments,
        prototypeKeys,
    }).result;
}
