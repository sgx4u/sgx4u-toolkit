import {
    arrayMergeValues,
    prototypeKeyValues,
} from "../constants/object-options.constants.js";
import { readChoice } from "../utils/describe-received.util.js";
import type { DefaultsOptionsType } from "../utils/merge.util.js";
import { defaultsDeepValues } from "../utils/merge.util.js";
import { isObjectLikeValue } from "../utils/value-kind.util.js";
import type { DefaultsDeepArgumentsType } from "./defaults-deep.type.js";

/**
 * Fills missing and `undefined` values at every level.
 *
 * `object` wins, including a present `null`, `0`, or `""`. Later defaults fill
 * the remaining gaps. An array `defaults` is a list of sources. The inputs are
 * not mutated. Dangerous keys are skipped unless `prototypeKeys` says
 * otherwise.
 *
 * @returns A new object or array, or `undefined` when `object` is not object-like or `defaults` is neither object-like nor an array.
 * @throws {@link RangeError} When `arrayMerge` or `prototypeKeys` is unknown, or when `prototypeKeys` is `"throw"` and a dangerous key is written.
 */
export function defaultsDeep(
    defaultsDeepArguments: DefaultsDeepArgumentsType,
): object | undefined {
    if (
        !isObjectLikeValue(defaultsDeepArguments) ||
        !isObjectLikeValue(defaultsDeepArguments.object)
    ) {
        return undefined;
    }

    const sources = listDefaultSources(defaultsDeepArguments.defaults);
    if (sources === undefined) return undefined;

    const options: DefaultsOptionsType = {
        functionName: "defaultsDeep",
        arrayMerge: readChoice({
            functionName: "defaultsDeep",
            value: defaultsDeepArguments.arrayMerge,
            name: "arrayMerge",
            allowed: arrayMergeValues,
            fallback: "replace",
        }),
        prototypeKeys: readChoice({
            functionName: "defaultsDeep",
            value: defaultsDeepArguments.prototypeKeys,
            name: "prototypeKeys",
            allowed: prototypeKeyValues,
            fallback: "skip",
        }),
    };
    return defaultsDeepValues({
        object: defaultsDeepArguments.object,
        sources,
        options,
    });
}

/**
 * Reads `defaults` as one object or a list of objects.
 *
 * @returns The sources, or `undefined` when `value` cannot be a source list.
 */
function listDefaultSources(value: unknown): readonly unknown[] | undefined {
    if (Array.isArray(value)) return value;
    if (isObjectLikeValue(value)) return [value];

    return undefined;
}
