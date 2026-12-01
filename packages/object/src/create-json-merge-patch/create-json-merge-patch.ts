import type { JSONValueType } from "../types/json-value.type.js";
import {
    readOwnProperty,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { formatExpectedError } from "@sgx4u/internal";

import {
    cloneJSONData,
    isJSONData,
    jsonDataAreEqual,
} from "../utils/json-data.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";
import type { CreateJSONMergePatchArgumentsType } from "./create-json-merge-patch.type.js";

/**
 * Builds an RFC 7396 JSON Merge Patch from `first` to `second`.
 *
 * When both values are plain objects, the result is an object. Keys only in
 * `first` become `null`. Keys only in `second` are copied. Keys in both whose
 * values are both plain objects are compared again. Any other changed value
 * is the second value. Unchanged keys are omitted. An empty object means
 * nothing changed.
 *
 * When they are not both plain objects, the result is `second` when `second`
 * is JSON, and `undefined` otherwise. Arrays are not merged; the second array
 * replaces the first. `null` in a document is a JSON value. `null` inside the
 * patch this function returns still means "remove" when it is applied, which
 * is the RFC 7396 limit: a merge patch cannot store a JSON `null`.
 *
 * A change that would have to copy a non-JSON value returns `undefined`.
 * The result is a clone.
 *
 * @throws {@link TypeError} When `createJSONMergePatchArguments` is not a plain object.
 */
export function createJSONMergePatch(
    createJSONMergePatchArguments: CreateJSONMergePatchArgumentsType,
): JSONValueType | undefined {
    if (!isPlainObjectValue(createJSONMergePatchArguments)) {
        throw new TypeError(
            formatExpectedError(
                "createJSONMergePatch",
                "createJSONMergePatchArguments",
                "a plain object",
                createJSONMergePatchArguments,
            ),
        );
    }

    return diffMerge({
        first: createJSONMergePatchArguments.first,
        second: createJSONMergePatchArguments.second,
    });
}

/**
 * Builds the merge patch for one pair.
 *
 * @returns The patch, or `undefined` when it cannot be represented as JSON.
 */
function diffMerge({
    first,
    second,
}: {
    first: unknown;
    second: unknown;
}): JSONValueType | undefined {
    if (isPlainObjectValue(first) && isPlainObjectValue(second)) {
        return diffObjects({ first, second });
    }

    if (!isJSONData(second)) return undefined;

    return cloneJSONData(second) as JSONValueType;
}

/**
 * Builds the object patch for two plain objects.
 *
 * @returns The patch object, or `undefined` when a changed value is not JSON.
 */
function diffObjects({
    first,
    second,
}: {
    first: object;
    second: object;
}): JSONValueType | undefined {
    const patch: Record<string, JSONValueType> = {};
    for (const key of Object.keys(first)) {
        if (!Object.hasOwn(second, key)) {
            writeOwnProperty({
                functionName: "createJSONMergePatch",
                target: patch,
                key,
                value: null,
                prototypeKeys: "keep",
            });
        }
    }

    for (const key of Object.keys(second)) {
        const right = readOwnProperty({ value: second, key });
        if (!Object.hasOwn(first, key)) {
            const copied = copyJSON(right);
            if (copied === undefined) return undefined;

            writeOwnProperty({
                functionName: "createJSONMergePatch",
                target: patch,
                key,
                value: copied,
                prototypeKeys: "keep",
            });
            continue;
        }

        const left = readOwnProperty({ value: first, key });
        if (isPlainObjectValue(left) && isPlainObjectValue(right)) {
            const child = diffObjects({ first: left, second: right });
            if (child === undefined) return undefined;
            if (isPlainObjectValue(child) && Object.keys(child).length === 0) {
                continue;
            }

            writeOwnProperty({
                functionName: "createJSONMergePatch",
                target: patch,
                key,
                value: child,
                prototypeKeys: "keep",
            });
            continue;
        }

        if (jsonDataAreEqual({ first: left, second: right })) {
            continue;
        }

        const copied = copyJSON(right);
        if (copied === undefined) return undefined;

        writeOwnProperty({
            functionName: "createJSONMergePatch",
            target: patch,
            key,
            value: copied,
            prototypeKeys: "keep",
        });
    }

    return patch;
}

/**
 * Clones `value` when it is JSON.
 *
 * @returns The clone, or `undefined` when `value` is not JSON.
 */
function copyJSON(value: unknown): JSONValueType | undefined {
    if (!isJSONData(value)) return undefined;

    return cloneJSONData(value) as JSONValueType;
}
