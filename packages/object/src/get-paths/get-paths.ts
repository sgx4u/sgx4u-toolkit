import {
    defaultPathDelimiter,
    pathStyleValues,
} from "../constants/object-options.constants.js";
import {
    readChoice,
    readPathDelimiter,
} from "../utils/describe-received.util.js";
import { readPathSegments } from "../utils/path-edit.util.js";
import { resolvePathSegments } from "../utils/path-text.util.js";
import { isObjectLikeValue } from "../utils/value-kind.util.js";
import type { ObjectPathType } from "../types/path.type.js";
import type { GetPathsArgumentsType } from "./get-paths.type.js";

/**
 * Reads one value for each path, in order.
 *
 * A missing path, an illegal path, and a sparse hole use `defaultValue`, or
 * `undefined` when that argument is omitted. An empty path reads `object`.
 * A present value of `undefined` stays `undefined`. The input is not mutated.
 *
 * Dangerous keys are skipped. The whole call returns `undefined` when
 * `object` is not object-like or `paths` is not an array. One bad path does
 * not reject the other paths.
 *
 * @throws {@link RangeError} When `pathStyle` is unknown or `pathDelimiter` is empty.
 */
export function getPaths(
    getPathsArguments: GetPathsArgumentsType,
): unknown[] | undefined {
    if (
        !isObjectLikeValue(getPathsArguments.object) ||
        !Array.isArray(getPathsArguments.paths)
    ) {
        return undefined;
    }

    const pathStyle = readChoice({
        value: getPathsArguments.pathStyle,
        name: "pathStyle",
        allowed: pathStyleValues,
        fallback: "dot",
    });
    const pathDelimiter = readPathDelimiter({
        value: getPathsArguments.pathDelimiter,
        fallback: defaultPathDelimiter,
    });
    const results: unknown[] = [];
    for (const path of getPathsArguments.paths) {
        results.push(
            readOnePath({
                object: getPathsArguments.object,
                path,
                pathStyle,
                pathDelimiter,
                defaultValue: getPathsArguments.defaultValue,
            }),
        );
    }

    return results;
}

/**
 * Reads one path, using the default when it is missing.
 *
 * @param defaultValue - The value used when the path is missing.
 */
function readOnePath({
    object,
    path,
    pathStyle,
    pathDelimiter,
    defaultValue,
}: {
    object: object;
    path: ObjectPathType;
    pathStyle: "dot" | "json-pointer";
    pathDelimiter: string;
    defaultValue: unknown;
}): unknown {
    const segments = resolvePathSegments({ path, pathStyle, pathDelimiter });
    if (segments === undefined) return defaultValue;

    const lookup = readPathSegments({
        root: object,
        segments,
        inherited: false,
        prototypeKeys: "skip",
    });
    if (!lookup.found) return defaultValue;

    return lookup.value;
}
