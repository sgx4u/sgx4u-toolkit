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
import type { GetPathParamsType, GetPathResultType } from "./get-path.type.js";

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
 */
export function getPath<
    ObjectType,
    const Path extends ObjectPathType,
    const DefaultValue = undefined,
>(
    params: GetPathParamsType<ObjectType, Path, DefaultValue>,
): GetPathResultType<ObjectType, Path, DefaultValue> {
    const pathStyle = readChoice({
        value: params.pathStyle,
        name: "pathStyle",
        allowed: pathStyleValues,
        fallback: "dot",
    });
    const prototypeKeys = readChoice({
        value: params.prototypeKeys,
        name: "prototypeKeys",
        allowed: prototypeKeyValues,
        fallback: "skip",
    });
    const pathDelimiter = readPathDelimiter({
        value: params.pathDelimiter,
        fallback: defaultPathDelimiter,
    });
    const segments = resolvePathSegments({
        path: params.path,
        pathStyle,
        pathDelimiter,
    });
    if (segments === undefined) {
        return params.defaultValue as GetPathResultType<
            ObjectType,
            Path,
            DefaultValue
        >;
    }
    const lookup = readPathSegments({
        root: params.object,
        segments,
        inherited: false,
        prototypeKeys,
    });
    if (!lookup.found) {
        return params.defaultValue as GetPathResultType<
            ObjectType,
            Path,
            DefaultValue
        >;
    }
    return lookup.value as GetPathResultType<ObjectType, Path, DefaultValue>;
}
