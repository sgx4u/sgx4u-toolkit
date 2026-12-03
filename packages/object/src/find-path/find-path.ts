import {
    defaultPathDelimiter,
    pathStyleValues,
} from "../constants/object-options.constants.js";
import type { PathSegmentType, PathStyleType } from "../types/path.type.js";
import { readArgumentRecord } from "../utils/argument-record.util.js";
import { readOwnProperty } from "../utils/dangerous-key.util.js";
import { formatExpectedError } from "@sgx4u/internal";
import {
    assertFunction,
    readChoice,
    readPathDelimiter,
} from "../utils/describe-received.util.js";

import {
    formatDotPathText,
    formatJSONPointerText,
} from "../utils/path-text.util.js";
import {
    isObjectLikeValue,
    isPlainObjectValue,
} from "../utils/value-kind.util.js";
import type { FindPathArgumentsType } from "./find-path.type.js";

/**
 * Returns the formatted path of the first depth-first match.
 *
 * The root is tested first. Plain objects and arrays are walked. Other
 * objects are tested and not entered. A cycle is not entered again. The
 * empty path is `""`. The input is not mutated.
 *
 * A missing or non-object arguments value raises `TypeError`.
 *
 * @returns The path text, or `undefined` when nothing matches.
 * @throws {@link TypeError} When the arguments value is not an object, or when `predicate` is not a function.
 * @throws {@link RangeError} When `pathStyle` or `pathDelimiter` is invalid.
 */
export function findPath(
    findPathArguments: FindPathArgumentsType,
): string | undefined {
    const resolved =
        readArgumentRecord<FindPathArgumentsType>(findPathArguments);
    if (resolved === undefined) {
        throw new TypeError(
            formatExpectedError(
                "findPath",
                "findPathArguments",
                "a plain object",
                findPathArguments,
            ),
        );
    }

    assertFunction({
        functionName: "findPath",
        value: resolved.predicate,
        name: "predicate",
    });
    const pathStyle = readChoice({
        functionName: "findPath",
        value: resolved.pathStyle,
        name: "pathStyle",
        allowed: pathStyleValues,
        fallback: "dot",
    });
    const pathDelimiter = readPathDelimiter({
        functionName: "findPath",
        value: resolved.pathDelimiter,
        fallback: defaultPathDelimiter,
    });

    return searchPath({
        value: resolved.object,
        path: [],
        root: resolved.object,
        predicate: resolved.predicate,
        pathStyle,
        pathDelimiter,
        ancestors: new Set(),
    });
}

/**
 * Tests one node, then its plain-object and array children.
 *
 * @returns The formatted path, or `undefined`.
 */
function searchPath({
    value,
    path,
    root,
    predicate,
    pathStyle,
    pathDelimiter,
    ancestors,
}: {
    value: unknown;
    path: readonly PathSegmentType[];
    root: unknown;
    predicate: FindPathArgumentsType["predicate"];
    pathStyle: PathStyleType;
    pathDelimiter: string;
    ancestors: Set<object>;
}): string | undefined {
    if (isObjectLikeValue(value) && ancestors.has(value)) return undefined;
    if (predicate(value, path, root)) {
        return formatSearchPath({ path, pathStyle, pathDelimiter });
    }

    if (!isObjectLikeValue(value)) return undefined;
    if (!Array.isArray(value) && !isPlainObjectValue(value)) return undefined;

    ancestors.add(value);
    const found = searchChildren({
        value,
        path,
        root,
        predicate,
        pathStyle,
        pathDelimiter,
        ancestors,
    });
    ancestors.delete(value);
    return found;
}

/**
 * Formats a path that a predicate accepted.
 *
 * @param pathStyle - `"dot"` or `"json-pointer"`.
 * @returns The path text, or `undefined` when it cannot be formatted.
 */
function formatSearchPath({
    path,
    pathStyle,
    pathDelimiter,
}: {
    path: readonly PathSegmentType[];
    pathStyle: PathStyleType;
    pathDelimiter: string;
}): string | undefined {
    if (pathStyle === "json-pointer") return formatJSONPointerText(path);

    return formatDotPathText({ segments: path, delimiter: pathDelimiter });
}

/**
 * Searches the children of a plain object or an array.
 *
 * @param value - The parent container.
 * @returns The formatted path, or `undefined`.
 */
function searchChildren({
    value,
    path,
    root,
    predicate,
    pathStyle,
    pathDelimiter,
    ancestors,
}: {
    value: object;
    path: readonly PathSegmentType[];
    root: unknown;
    predicate: FindPathArgumentsType["predicate"];
    pathStyle: PathStyleType;
    pathDelimiter: string;
    ancestors: Set<object>;
}): string | undefined {
    if (Array.isArray(value)) {
        for (let index = 0; index < value.length; index += 1) {
            if (!Object.hasOwn(value, index)) {
                continue;
            }

            const found = searchPath({
                value: value[index],
                path: [...path, index],
                root,
                predicate,
                pathStyle,
                pathDelimiter,
                ancestors,
            });
            if (found !== undefined) return found;
        }

        return undefined;
    }

    for (const key of Object.keys(value)) {
        const found = searchPath({
            value: readOwnProperty({ value, key }),
            path: [...path, key],
            root,
            predicate,
            pathStyle,
            pathDelimiter,
            ancestors,
        });
        if (found !== undefined) return found;
    }

    return undefined;
}
