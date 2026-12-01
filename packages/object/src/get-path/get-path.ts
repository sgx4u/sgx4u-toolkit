import {
    defaultPathDelimiter,
    pathStyleValues,
    prototypeKeyValues,
} from "../constants/object-options.constants.js";
import { readArgumentRecord } from "../utils/argument-record.util.js";
import { readPathSegments } from "../utils/path-edit.util.js";
import { resolvePathSegments } from "../utils/path-text.util.js";
import {
    readChoice,
    readPathDelimiter,
} from "../utils/describe-received.util.js";
import type { ObjectPathType } from "../types/path.type.js";
import type {
    GetPathArgumentsType,
    GetPathResultType,
} from "./get-path.type.js";

/**
 * Reads the value at `path`.
 *
 * An empty path returns `object`. A missing path, a sparse array hole, and
 * an illegal path return `defaultValue`, or `undefined` when that argument
 * is omitted. A present value of `undefined` is returned as `undefined` and
 * does not select the default. The input is not mutated.
 *
 * Dangerous keys are skipped unless `prototypeKeys` is `"keep"`. `"throw"`
 * does not raise while reading; it is treated as `"skip"`. An unknown
 * `pathStyle` or `prototypeKeys`, or an empty `pathDelimiter`, raises
 * `RangeError`.
 *
 * A missing or non-object arguments value returns `undefined`.
 *
 * @throws {@link RangeError} When `pathStyle` or `prototypeKeys` is unknown, or when `pathDelimiter` is empty.
 */
export function getPath<
    ObjectType,
    const Path extends ObjectPathType,
    const DefaultValue = undefined,
>(
    getPathArguments: GetPathArgumentsType<ObjectType, Path, DefaultValue>,
): GetPathResultType<ObjectType, Path, DefaultValue> {
    const resolved =
        readArgumentRecord<
            GetPathArgumentsType<ObjectType, Path, DefaultValue>
        >(getPathArguments);
    if (resolved === undefined) {
        return undefined as GetPathResultType<ObjectType, Path, DefaultValue>;
    }

    const pathStyle = readChoice({
        functionName: "getPath",
        value: resolved.pathStyle,
        name: "pathStyle",
        allowed: pathStyleValues,
        fallback: "dot",
    });
    const prototypeKeys = readChoice({
        functionName: "getPath",
        value: resolved.prototypeKeys,
        name: "prototypeKeys",
        allowed: prototypeKeyValues,
        fallback: "skip",
    });
    const pathDelimiter = readPathDelimiter({
        functionName: "getPath",
        value: resolved.pathDelimiter,
        fallback: defaultPathDelimiter,
    });
    const segments = resolvePathSegments({
        path: resolved.path,
        pathStyle,
        pathDelimiter,
    });
    if (segments === undefined) {
        return resolved.defaultValue as GetPathResultType<
            ObjectType,
            Path,
            DefaultValue
        >;
    }

    const lookup = readPathSegments({
        root: resolved.object,
        segments,
        inherited: false,
        prototypeKeys,
    });
    if (!lookup.found) {
        return resolved.defaultValue as GetPathResultType<
            ObjectType,
            Path,
            DefaultValue
        >;
    }

    return lookup.value as GetPathResultType<ObjectType, Path, DefaultValue>;
}
