import {
    defaultPathDelimiter,
    pathStyleValues,
} from "../constants/object-options.constants.js";
import {
    readChoice,
    readPathDelimiter,
} from "../utils/describe-received.util.js";
import { readParameterRecord } from "../utils/parameter-record.util.js";
import {
    parseDotPathText,
    resolvePathSegments,
} from "../utils/path-text.util.js";
import type { PathSegmentType } from "../types/path.type.js";
import type { ParseObjectPathParamsType } from "./parse-object-path.type.js";

const parseObjectPathFields: readonly string[] = [
    "path",
    "pathStyle",
    "pathDelimiter",
];

/**
 * Parses path text into segments.
 *
 * A string uses dot style and `"."`. An options object is recognized when
 * it is a plain object, owns `path`, and owns no other keys. An illegal
 * string returns `undefined` and does not throw. An unknown `pathStyle` or
 * an empty `pathDelimiter` on the options form raises `RangeError`.
 *
 * An empty string is the empty path and returns an empty array. Canonical
 * indexes become numbers. The input string is not modified.
 */
export function parseObjectPath(path: string): PathSegmentType[] | undefined;
/** @throws {RangeError} When `pathStyle` is unknown or `pathDelimiter` is empty. */
export function parseObjectPath(
    params: ParseObjectPathParamsType,
): PathSegmentType[] | undefined;
/**
 * @param pathOrParams - A path string or the options object.
 */
export function parseObjectPath(
    pathOrParams: unknown,
): PathSegmentType[] | undefined {
    if (typeof pathOrParams === "string")
        return parseDotPathText({
            path: pathOrParams,
            delimiter: defaultPathDelimiter,
        });
    const record = readParameterRecord({
        value: pathOrParams,
        requiredKey: "path",
        allowedKeys: parseObjectPathFields,
    });
    if (record === undefined) return undefined;
    const pathStyle = readChoice({
        value: record.pathStyle,
        name: "pathStyle",
        allowed: pathStyleValues,
        fallback: "dot",
    });
    const pathDelimiter = readPathDelimiter({
        value: record.pathDelimiter,
        fallback: defaultPathDelimiter,
    });
    if (typeof record.path !== "string") return undefined;
    return resolvePathSegments({
        path: record.path,
        pathStyle,
        pathDelimiter,
    });
}
