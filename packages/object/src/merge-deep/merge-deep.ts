import {
    arrayMergeValues,
    circularValues,
    prototypeKeyValues,
} from "../constants/object-options.constants.js";
import { assertFunction, readChoice } from "../utils/describe-received.util.js";
import { mergeDeepValues } from "../utils/merge.util.js";
import type { MergeOptionsType, MergeVisitType } from "../utils/merge.util.js";
import { isObjectLikeValue } from "../utils/value-kind.util.js";
import type { MergeDeepArgumentsType } from "./merge-deep.type.js";

/**
 * Deep-merges object-like values from left to right.
 *
 * Later plain objects overlay earlier ones. A non-object item is ignored. When
 * `customizer` returns `undefined`, the merge util keeps its default rule for
 * that key. The inputs are not mutated. Dangerous keys are skipped unless
 * `prototypeKeys` says otherwise.
 *
 * @returns A new object or array, or `undefined` when `objects` is not an array.
 * @throws {@link TypeError} When `customizer` is present and is not a function.
 * @throws {@link RangeError} When `arrayMerge`, `prototypeKeys`, or `circular` is unknown, or when `circular` is `"throw"` and a source cycle is found.
 */
export function mergeDeep(
    mergeDeepArguments: MergeDeepArgumentsType,
): object | undefined {
    if (
        !isObjectLikeValue(mergeDeepArguments) ||
        !Array.isArray(mergeDeepArguments.objects)
    ) {
        return undefined;
    }

    const customizer = readCustomizer(mergeDeepArguments.customizer);
    const options: MergeOptionsType = {
        functionName: "mergeDeep",
        arrayMerge: readChoice({
            functionName: "mergeDeep",
            value: mergeDeepArguments.arrayMerge,
            name: "arrayMerge",
            allowed: arrayMergeValues,
            fallback: "replace",
        }),
        circular: readChoice({
            functionName: "mergeDeep",
            value: mergeDeepArguments.circular,
            name: "circular",
            allowed: circularValues,
            fallback: "preserve",
        }),
        prototypeKeys: readChoice({
            functionName: "mergeDeep",
            value: mergeDeepArguments.prototypeKeys,
            name: "prototypeKeys",
            allowed: prototypeKeyValues,
            fallback: "skip",
        }),
    };
    if (customizer !== undefined) {
        options.customizer = customizer;
    }

    return mergeDeepValues({ objects: mergeDeepArguments.objects, options });
}

/**
 * Checks `customizer` when the caller passed one.
 *
 * @param value - The `customizer` field, which may be omitted.
 * @returns The customizer, or `undefined` when it was omitted.
 * @throws {@link TypeError} When `value` is present and is not a function.
 */
function readCustomizer(
    value: unknown,
): ((details: MergeVisitType) => unknown) | undefined {
    if (value === undefined) return undefined;

    assertFunction({ functionName: "mergeDeep", value, name: "customizer" });
    return value as (details: MergeVisitType) => unknown;
}
