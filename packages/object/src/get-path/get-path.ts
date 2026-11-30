import {
    defaultPathDelimiter,
    pathStyleValues,
    prototypeKeyValues,
} from "../constants/object-options.constants.js";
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
 * @throws {@link RangeError} When `pathStyle` or `prototypeKeys` is unknown, or when `pathDelimiter` is empty.
 */
export function getPath<
    ObjectType,
    const Path extends ObjectPathType,
    const DefaultValue = undefined,
>(
    getPathArguments: GetPathArgumentsType<ObjectType, Path, DefaultValue>,
): GetPathResultType<ObjectType, Path, DefaultValue> {
    const pathStyle = readChoice({
        value: getPathArguments.pathStyle,
        name: "pathStyle",
        allowed: pathStyleValues,
        fallback: "dot",
    });
    const prototypeKeys = readChoice({
        value: getPathArguments.prototypeKeys,
        name: "prototypeKeys",
        allowed: prototypeKeyValues,
        fallback: "skip",
    });
    const pathDelimiter = readPathDelimiter({
        value: getPathArguments.pathDelimiter,
        fallback: defaultPathDelimiter,
    });
    const segments = resolvePathSegments({
        path: getPathArguments.path,
        pathStyle,
        pathDelimiter,
    });
    if (segments === undefined) {
        return getPathArguments.defaultValue as GetPathResultType<
            ObjectType,
            Path,
            DefaultValue
        >;
    }

    const lookup = readPathSegments({
        root: getPathArguments.object,
        segments,
        inherited: false,
        prototypeKeys,
    });
    if (!lookup.found) {
        return getPathArguments.defaultValue as GetPathResultType<
            ObjectType,
            Path,
            DefaultValue
        >;
    }

    return lookup.value as GetPathResultType<ObjectType, Path, DefaultValue>;
}
