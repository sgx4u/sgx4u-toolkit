import {
    defaultPathDelimiter,
    pathStyleValues,
    prototypeKeyValues,
} from "../constants/object-options.constants.js";
import { readArgumentRecord } from "../utils/argument-record.util.js";
import { readChoiceOrSkip } from "../utils/describe-received.util.js";
import { readPathSegments } from "../utils/path-edit.util.js";
import { resolvePathSegments } from "../utils/path-text.util.js";
import type { HasPathArgumentsType } from "./has-path.type.js";

/**
 * Reports whether `path` can be read from `object`.
 *
 * Own properties are required unless `inherited` is true. A sparse array
 * hole is missing. An empty path is present, because it addresses the value
 * itself, including `null` and primitives. An illegal path is missing.
 * Dangerous keys are missing unless `prototypeKeys` is `"keep"`.
 *
 * An unknown `pathStyle`, `prototypeKeys`, or `inherited`, or an empty
 * `pathDelimiter`, returns `false` rather than throw. `"throw"` does not
 * raise; it is read as `"skip"`. The input is not mutated.
 *
 * A missing or non-object arguments value returns `false`.
 */
export function hasPath(hasPathArguments: HasPathArgumentsType): boolean {
    const resolved = readArgumentRecord<HasPathArgumentsType>(hasPathArguments);
    if (resolved === undefined) return false;

    const pathStyle = readChoiceOrSkip({
        value: resolved.pathStyle,
        allowed: pathStyleValues,
        fallback: "dot",
    });
    const prototypeKeys = readChoiceOrSkip({
        value: resolved.prototypeKeys,
        allowed: prototypeKeyValues,
        fallback: "skip",
    });
    const pathDelimiter = readDelimiterOrSkip(resolved.pathDelimiter);
    if (
        pathStyle === undefined ||
        prototypeKeys === undefined ||
        pathDelimiter === undefined ||
        !isInheritedFlag(resolved.inherited)
    ) {
        return false;
    }

    const segments = resolvePathSegments({
        path: resolved.path,
        pathStyle,
        pathDelimiter,
    });
    if (segments === undefined) return false;

    return readPathSegments({
        root: resolved.object,
        segments,
        inherited: resolved.inherited === true,
        prototypeKeys,
    }).found;
}

/**
 * Reads a delimiter without throwing.
 *
 * @returns A non-empty string, or `undefined` when the value is not allowed.
 */
function readDelimiterOrSkip(value: unknown): string | undefined {
    if (value === undefined) return defaultPathDelimiter;
    if (typeof value === "string" && value.length > 0) return value;

    return undefined;
}

/** Whether `value` is an allowed `inherited` flag. */
function isInheritedFlag(value: unknown): boolean {
    return value === undefined || typeof value === "boolean";
}
