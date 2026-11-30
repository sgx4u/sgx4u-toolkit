import {
    defaultPathDelimiter,
    pathStyleValues,
    prototypeKeyValues,
} from "../constants/object-options.constants.js";
import {
    readChoice,
    readPathDelimiter,
} from "../utils/describe-received.util.js";
import { setPathSegments } from "../utils/path-edit.util.js";
import { resolvePathSegments } from "../utils/path-text.util.js";
import { isObjectLikeValue } from "../utils/value-kind.util.js";
import type { SetPathArgumentsType } from "./set-path.type.js";

/**
 * Returns a copy of `object` with `value` stored at `path`.
 *
 * Ancestors on the path are copied. Unchanged subtrees keep their
 * references. When the stored value is already the value at that path, the
 * same object is returned. The input is not mutated. A missing parent is
 * created: a following index creates an array, and any other segment creates
 * a plain object.
 *
 * An empty path replaces the root, and that replacement is returned even
 * when it is not an object. An illegal path returns `undefined`. `null`,
 * primitives, and functions return `undefined`. Arrays are copied.
 *
 * Dangerous keys follow `prototypeKeys`. `"skip"` drops the key and can
 * also drop a dangerous own key while copying an ancestor. `"keep"` writes
 * an own data property and does not change `Object.prototype`. `"throw"`
 * raises `RangeError` and writes nothing.
 *
 * @returns The edited object, the same object when nothing changed, or `undefined` when the input cannot be edited.
 * @throws {@link RangeError} When `pathStyle` or `prototypeKeys` is unknown, `pathDelimiter` is empty, or a dangerous key is rejected.
 */
export function setPath(setPathArguments: SetPathArgumentsType): unknown {
    const pathStyle = readChoice({
        value: setPathArguments.pathStyle,
        name: "pathStyle",
        allowed: pathStyleValues,
        fallback: "dot",
    });
    const prototypeKeys = readChoice({
        value: setPathArguments.prototypeKeys,
        name: "prototypeKeys",
        allowed: prototypeKeyValues,
        fallback: "skip",
    });
    const pathDelimiter = readPathDelimiter({
        value: setPathArguments.pathDelimiter,
        fallback: defaultPathDelimiter,
    });
    if (!isObjectLikeValue(setPathArguments.object)) return undefined;

    const segments = resolvePathSegments({
        path: setPathArguments.path,
        pathStyle,
        pathDelimiter,
    });
    if (segments === undefined) return undefined;

    return setPathSegments({
        root: setPathArguments.object,
        segments,
        value: setPathArguments.value,
        prototypeKeys,
    }).result;
}
