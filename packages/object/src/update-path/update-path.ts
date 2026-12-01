import {
    defaultPathDelimiter,
    pathStyleValues,
    prototypeKeyValues,
} from "../constants/object-options.constants.js";
import { readArgumentRecord } from "../utils/argument-record.util.js";
import { formatExpectedError } from "@sgx4u/internal";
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
 * A missing or non-object arguments value raises `TypeError`.
 *
 * @returns The edited object, or `undefined` when the input cannot be edited.
 * @throws {@link TypeError} When the arguments value is not an object, or when `updater` is not a function.
 * @throws {@link RangeError} When `pathStyle` or `prototypeKeys` is unknown, `pathDelimiter` is empty, or a dangerous key is rejected.
 */
export function updatePath(
    updatePathArguments: UpdatePathArgumentsType,
): unknown {
    const resolved =
        readArgumentRecord<UpdatePathArgumentsType>(updatePathArguments);
    if (resolved === undefined) {
        throw new TypeError(
            formatExpectedError(
                "updatePath",
                "updatePathArguments",
                "a plain object",
                updatePathArguments,
            ),
        );
    }

    assertFunction({
        functionName: "updatePath",
        value: resolved.updater,
        name: "updater",
    });
    const pathStyle = readChoice({
        functionName: "updatePath",
        value: resolved.pathStyle,
        name: "pathStyle",
        allowed: pathStyleValues,
        fallback: "dot",
    });
    const prototypeKeys = readChoice({
        functionName: "updatePath",
        value: resolved.prototypeKeys,
        name: "prototypeKeys",
        allowed: prototypeKeyValues,
        fallback: "skip",
    });
    const pathDelimiter = readPathDelimiter({
        functionName: "updatePath",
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

    const lookup = readPathSegments({
        root: resolved.object,
        segments,
        inherited: false,
        prototypeKeys,
    });
    const current = lookup.found ? lookup.value : undefined;
    return setPathSegments({
        functionName: "updatePath",
        root: resolved.object,
        segments,
        value: resolved.updater(current),
        prototypeKeys,
    }).result;
}
