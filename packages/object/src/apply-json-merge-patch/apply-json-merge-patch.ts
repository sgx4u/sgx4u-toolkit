import { prototypeKeyValues } from "../constants/object-options.constants.js";
import type { PrototypeKeysType } from "../types/object-config.type.js";
import {
    isDangerousKey,
    readOwnProperty,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { formatExpectedError } from "@sgx4u/internal";
import { readChoice } from "../utils/describe-received.util.js";

import { cloneJSONData } from "../utils/json-data.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";
import type { ApplyJSONMergePatchArgumentsType } from "./apply-json-merge-patch.type.js";

/**
 * Applies an RFC 7396 JSON Merge Patch without mutating `object`.
 *
 * A patch that is not a plain object replaces the document with a clone of
 * the patch. A plain-object patch clones the target, or starts from `{}`
 * when the target is not a plain object. `null` removes a key. A plain-object
 * value merges into that key. Any other value is stored as a clone.
 *
 * Dangerous keys follow `prototypeKeys`. `"skip"` does not write them and
 * does not change `Object.prototype`. The inputs are not mutated.
 *
 * @throws {@link TypeError} When `applyJSONMergePatchArguments` is not a plain object.
 * @throws {@link RangeError} When `prototypeKeys` is unknown, or when it is `"throw"` and the patch uses a dangerous key.
 */
export function applyJSONMergePatch(
    applyJSONMergePatchArguments: ApplyJSONMergePatchArgumentsType,
): unknown {
    if (!isPlainObjectValue(applyJSONMergePatchArguments)) {
        throw new TypeError(
            formatExpectedError(
                "applyJSONMergePatch",
                "applyJSONMergePatchArguments",
                "a plain object",
                applyJSONMergePatchArguments,
            ),
        );
    }

    const prototypeKeys = readChoice({
        functionName: "applyJSONMergePatch",
        value: applyJSONMergePatchArguments.prototypeKeys,
        name: "prototypeKeys",
        allowed: prototypeKeyValues,
        fallback: "skip",
    });
    return mergeValue({
        target: applyJSONMergePatchArguments.object,
        patch: applyJSONMergePatchArguments.patch,
        prototypeKeys,
    });
}

/**
 * Merges `patch` into `target`.
 *
 * @param prototypeKeys - How dangerous keys are written.
 * @throws {@link RangeError} When a dangerous key is rejected.
 */
function mergeValue({
    target,
    patch,
    prototypeKeys,
}: {
    target: unknown;
    patch: unknown;
    prototypeKeys: PrototypeKeysType;
}): unknown {
    if (!isPlainObjectValue(patch)) return cloneJSONData(patch);

    const result: Record<string, unknown> = isPlainObjectValue(target)
        ? (cloneJSONData(target) as Record<string, unknown>)
        : {};
    for (const key of Object.keys(patch)) {
        if (isDangerousKey(key)) {
            if (prototypeKeys === "throw") {
                throw new RangeError(
                    `applyJSONMergePatch: expected no dangerous key when "prototypeKeys" is "throw", but received "${key}."`,
                );
            }

            if (prototypeKeys === "skip") {
                continue;
            }
        }

        const value = readOwnProperty({ value: patch, key });
        if (value === null) {
            Reflect.deleteProperty(result, key);
            continue;
        }

        if (isPlainObjectValue(value)) {
            const current = Object.hasOwn(result, key)
                ? readOwnProperty({ value: result, key })
                : undefined;
            writeOwnProperty({
                functionName: "applyJSONMergePatch",
                target: result,
                key,
                value: mergeValue({
                    target: current,
                    patch: value,
                    prototypeKeys,
                }),
                prototypeKeys,
            });
            continue;
        }

        writeOwnProperty({
            functionName: "applyJSONMergePatch",
            target: result,
            key,
            value: cloneJSONData(value),
            prototypeKeys,
        });
    }

    return result;
}
