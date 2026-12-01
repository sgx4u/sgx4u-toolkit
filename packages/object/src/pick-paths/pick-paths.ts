import {
    defaultPathDelimiter,
    pathStyleValues,
} from "../constants/object-options.constants.js";
import { readArgumentRecord } from "../utils/argument-record.util.js";
import { createDictionary } from "../utils/dangerous-key.util.js";
import {
    readChoice,
    readPathDelimiter,
} from "../utils/describe-received.util.js";
import { readPathSegments, setPathSegments } from "../utils/path-edit.util.js";
import { resolvePathSegments } from "../utils/path-text.util.js";
import { isObjectLikeValue } from "../utils/value-kind.util.js";
import type { PickPathsArgumentsType } from "./pick-paths.type.js";

/**
 * Rebuilds an object that contains only the given paths.
 *
 * Each path is read with `readPathSegments` and written with
 * `setPathSegments`, from left to right. A missing path, an illegal path,
 * and an empty path are left out. A later path overwrites an earlier one
 * when they select the same location. Leaf values keep their references.
 * The input is not mutated.
 *
 * The result is a new plain object, or a new array when `object` is an
 * array. Dangerous keys are skipped, so a path such as `__proto__.polluted`
 * is not copied and does not change `Object.prototype`. `null`, primitives,
 * and functions return `undefined`.
 *
 * A missing or non-object arguments value returns `undefined`.
 *
 * @returns The projection, or `undefined` when `object` is not object-like or `paths` is not an array.
 * @throws {@link RangeError} When `pathStyle` is unknown or `pathDelimiter` is empty.
 */
export function pickPaths(pickPathsArguments: PickPathsArgumentsType): unknown {
    const resolved =
        readArgumentRecord<PickPathsArgumentsType>(pickPathsArguments);
    if (resolved === undefined) return undefined;

    if (!isObjectLikeValue(resolved.object) || !Array.isArray(resolved.paths)) {
        return undefined;
    }

    const pathStyle = readChoice({
        functionName: "pickPaths",
        value: resolved.pathStyle,
        name: "pathStyle",
        allowed: pathStyleValues,
        fallback: "dot",
    });
    const pathDelimiter = readPathDelimiter({
        functionName: "pickPaths",
        value: resolved.pathDelimiter,
        fallback: defaultPathDelimiter,
    });
    let result: unknown = Array.isArray(resolved.object)
        ? []
        : createDictionary(resolved.object);
    for (const path of resolved.paths) {
        const segments = resolvePathSegments({
            path,
            pathStyle,
            pathDelimiter,
        });
        if (segments === undefined || segments.length === 0) {
            continue;
        }

        const lookup = readPathSegments({
            root: resolved.object,
            segments,
            inherited: false,
            prototypeKeys: "skip",
        });
        if (!lookup.found) {
            continue;
        }
        result = setPathSegments({
            functionName: "pickPaths",
            root: result,
            segments,
            value: lookup.value,
            prototypeKeys: "skip",
        }).result;
    }

    return result;
}
