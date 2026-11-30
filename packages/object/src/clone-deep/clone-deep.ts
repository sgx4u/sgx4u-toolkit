import {
    circularValues,
    prototypeKeyValues,
    prototypePolicyValues,
} from "../constants/object-options.constants.js";
import { cloneDeepValue } from "../utils/clone.util.js";
import type { CloneDeepOptionsType } from "../utils/clone.util.js";
import { readChoice } from "../utils/describe-received.util.js";
import { readParameterRecord } from "../utils/parameter-record.util.js";

const cloneDeepFields = [
    "value",
    "circular",
    "prototypes",
    "prototypeKeys",
] as const;

/**
 * Deep-copies `value`.
 *
 * Pass a value, or `{ value, circular, prototypes, prototypeKeys }`. The
 * object form is recognized with `readParameterRecord` when the argument owns
 * `value` and its own string keys are only that allowed set. To copy an object
 * that has exactly those keys, give it another own key, or pass it as the
 * `value` of an options object. The input is not mutated.
 *
 * @param value - The value to copy, or the options object.
 * @throws {@link RangeError} When `circular`, `prototypes`, or `prototypeKeys` is unknown, or when `circular` is `"throw"` and `cloneDeepValue` finds a cycle.
 */
export function cloneDeep(value: unknown): unknown {
    const record = readParameterRecord({
        value,
        requiredKey: "value",
        allowedKeys: cloneDeepFields,
    });
    if (record !== undefined) {
        return cloneDeepValue({
            value: record.value,
            options: readCloneOptions(record),
        });
    }

    return cloneDeepValue({
        value,
        options: {
            functionName: "cloneDeep",
            circular: "preserve",
            prototypeKeys: "skip",
            prototypes: "strip",
        },
    });
}

/**
 * Reads the clone policies from an options object.
 *
 * @throws {@link RangeError} When a policy is not one of the known values.
 */
function readCloneOptions(
    cloneDeepArguments: Record<string, unknown>,
): CloneDeepOptionsType {
    return {
        functionName: "cloneDeep",
        circular: readChoice({
            functionName: "cloneDeep",
            value: cloneDeepArguments.circular,
            name: "circular",
            allowed: circularValues,
            fallback: "preserve",
        }),
        prototypeKeys: readChoice({
            functionName: "cloneDeep",
            value: cloneDeepArguments.prototypeKeys,
            name: "prototypeKeys",
            allowed: prototypeKeyValues,
            fallback: "skip",
        }),
        prototypes: readChoice({
            functionName: "cloneDeep",
            value: cloneDeepArguments.prototypes,
            name: "prototypes",
            allowed: prototypePolicyValues,
            fallback: "strip",
        }),
    };
}
