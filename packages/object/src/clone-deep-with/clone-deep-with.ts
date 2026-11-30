import {
    circularValues,
    prototypePolicyValues,
} from "../constants/object-options.constants.js";
import { cloneDeepValue } from "../utils/clone.util.js";
import type { CloneVisitType } from "../utils/clone.util.js";
import { assertFunction, readChoice } from "../utils/describe-received.util.js";
import { isObjectLikeValue } from "../utils/value-kind.util.js";
import type { CloneDeepWithArgumentsType } from "./clone-deep-with.type.js";

/**
 * Returned from a `cloneDeepWith` customizer to keep the default clone.
 *
 * `undefined` is a real clone result. It does not continue.
 */
export const cloneContinue: unique symbol = Symbol("cloneContinue");

/**
 * Deep-copies `value`, asking `customizer` at every node.
 *
 * When the customizer returns `cloneContinue`, the default clone proceeds.
 * When it returns `undefined`, the clone stores `undefined`. Dangerous keys are
 * skipped. The input is not mutated.
 *
 * @returns The copy. The root customizer can make this `undefined`.
 * @throws {@link TypeError} When `customizer` is not a function.
 * @throws {@link RangeError} When `circular` or `prototypes` is unknown, or when `circular` is `"throw"` and `cloneDeepValue` finds a cycle.
 */
export function cloneDeepWith(
    cloneDeepWithArguments: CloneDeepWithArgumentsType,
): unknown {
    const record = isObjectLikeValue(cloneDeepWithArguments)
        ? cloneDeepWithArguments
        : undefined;
    const customizer = readCustomizer(record?.customizer);
    return cloneDeepValue({
        value: record?.value,
        options: {
            functionName: "cloneDeepWith",
            circular: readChoice({
                functionName: "cloneDeepWith",
                value: record?.circular,
                name: "circular",
                allowed: circularValues,
                fallback: "preserve",
            }),
            continueSentinel: cloneContinue,
            customizer,
            prototypeKeys: "skip",
            prototypes: readChoice({
                functionName: "cloneDeepWith",
                value: record?.prototypes,
                name: "prototypes",
                allowed: prototypePolicyValues,
                fallback: "strip",
            }),
        },
    });
}

/**
 * Requires `customizer` to be a function.
 *
 * @param value - The `customizer` field.
 * @throws {@link TypeError} When `value` is not a function.
 */
function readCustomizer(value: unknown): (details: CloneVisitType) => unknown {
    assertFunction({
        functionName: "cloneDeepWith",
        value,
        name: "customizer",
    });
    return value as (details: CloneVisitType) => unknown;
}
