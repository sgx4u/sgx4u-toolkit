import {
    defaultPathDelimiter,
    pathStyleValues,
    prototypeKeyValues,
} from "../constants/object-options.constants.js";
import {
    assertFunction,
    readChoice,
    readPathDelimiter,
} from "../utils/describe-received.util.js";
import { readPathSegments, setPathSegments } from "../utils/path-edit.util.js";
import { resolvePathSegments } from "../utils/path-text.util.js";
import { isObjectLikeValue } from "../utils/value-kind.util.js";
import type { UpdatePathArgumentsType } from "./update-path.type.js";

/**
 * Returns a copy of `object` with the value at `path` replaced.
 *
 * The current value is read and passed to `updater`. A missing path passes
 * `undefined`. The returned value is written with the same rules as
 * `setPath`. When that write does not change the object, the same object is
 * returned. The input is not mutated.
 *
 * `updater` is not called when `object` is not object-like or the path text
 * is illegal; those calls return `undefined`. An updater that is not a
 * function raises `TypeError` before the options are checked. Dangerous
 * keys follow `prototypeKeys` on the write. The read treats `"throw"` as
 * `"skip"`, then the write raises if a dangerous key is rejected.
 *
 * @returns The edited object, or `undefined` when the input cannot be edited.
 * @throws {@link RangeError} When `pathStyle` or `prototypeKeys` is unknown, `pathDelimiter` is empty, or a dangerous key is rejected.
 */
export function updatePath(
    updatePathArguments: UpdatePathArgumentsType,
): unknown {
    assertFunction({ value: updatePathArguments.updater, name: "updater" });
    const pathStyle = readChoice({
        value: updatePathArguments.pathStyle,
        name: "pathStyle",
        allowed: pathStyleValues,
        fallback: "dot",
    });
    const prototypeKeys = readChoice({
        value: updatePathArguments.prototypeKeys,
        name: "prototypeKeys",
        allowed: prototypeKeyValues,
        fallback: "skip",
    });
    const pathDelimiter = readPathDelimiter({
        value: updatePathArguments.pathDelimiter,
        fallback: defaultPathDelimiter,
    });
    if (!isObjectLikeValue(updatePathArguments.object)) return undefined;

    const segments = resolvePathSegments({
        path: updatePathArguments.path,
        pathStyle,
        pathDelimiter,
    });
    if (segments === undefined) return undefined;

    const lookup = readPathSegments({
        root: updatePathArguments.object,
        segments,
        inherited: false,
        prototypeKeys,
    });
    const current = lookup.found ? lookup.value : undefined;
    return setPathSegments({
        root: updatePathArguments.object,
        segments,
        value: updatePathArguments.updater(current),
        prototypeKeys,
    }).result;
}
