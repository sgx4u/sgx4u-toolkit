import type { JSONPatchOperationType } from "../types/json-patch.type.js";
import type { PathSegmentType } from "../types/path.type.js";
import { formatExpectedError } from "@sgx4u/internal";

import {
    cloneJSONData,
    containsCycle,
    jsonDataAreEqual,
} from "../utils/json-data.util.js";
import { readOwnProperty } from "../utils/dangerous-key.util.js";
import { formatJSONPointerText } from "../utils/path-text.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";
import type { CreateJSONPatchArgumentsType } from "./create-json-patch.type.js";

/**
 * Builds an RFC 6902 patch that turns `first` into `second`.
 *
 * Equal values return `[]`. Arrays are compared by index: shared indexes are
 * patched in place, extra indexes are removed from the end, and new indexes
 * are added at the end. Objects are compared by key. Nested arrays and plain
 * objects are patched inside their path. Any other difference is a
 * `"replace"`. `"move"` and `"copy"` are never emitted. `applyJSONPatch`
 * still accepts `"move"`.
 *
 * A cycle that is not equal to the other value becomes one `"replace"` at
 * `""`, because a pointer walk cannot name the cycle. The patch stores clones
 * of the inserted values.
 *
 * @returns Operations that turn `first` into `second`.
 * @throws {@link TypeError} When `createJSONPatchArguments` is not a plain object.
 */
export function createJSONPatch(
    createJSONPatchArguments: CreateJSONPatchArgumentsType,
): JSONPatchOperationType[] {
    if (!isPlainObjectValue(createJSONPatchArguments)) {
        throw new TypeError(
            formatExpectedError(
                "createJSONPatch",
                "createJSONPatchArguments",
                "a plain object",
                createJSONPatchArguments,
            ),
        );
    }

    if (
        jsonDataAreEqual({
            first: createJSONPatchArguments.first,
            second: createJSONPatchArguments.second,
        })
    ) {
        return [];
    }

    if (
        containsCycle(createJSONPatchArguments.first) ||
        containsCycle(createJSONPatchArguments.second)
    ) {
        return [
            replaceOperation({
                segments: [],
                value: createJSONPatchArguments.second,
            }),
        ];
    }

    const operations: JSONPatchOperationType[] = [];
    diffNode({
        first: createJSONPatchArguments.first,
        second: createJSONPatchArguments.second,
        segments: [],
        operations,
    });
    return operations;
}

/**
 * Compares two arrays by index.
 *
 * Removes are emitted from the last extra index backward so earlier indexes
 * stay valid when the patch is applied. Adds use the index after those
 * removes.
 */
function diffArray({
    first,
    second,
    segments,
    operations,
}: {
    first: readonly unknown[];
    second: readonly unknown[];
    segments: readonly PathSegmentType[];
    operations: JSONPatchOperationType[];
}): void {
    const shared = Math.min(first.length, second.length);
    for (let index = 0; index < shared; index += 1) {
        diffNode({
            first: first[index],
            second: second[index],
            segments: [...segments, index],
            operations,
        });
    }

    for (let index = first.length - 1; index >= second.length; index -= 1) {
        operations.push(removeOperation([...segments, index]));
    }

    for (let index = first.length; index < second.length; index += 1) {
        operations.push(
            addOperation({
                segments: [...segments, index],
                value: second[index],
            }),
        );
    }
}

/** Appends the patch from `first` to `second` at `segments`. */
function diffNode({
    first,
    second,
    segments,
    operations,
}: {
    first: unknown;
    second: unknown;
    segments: PathSegmentType[];
    operations: JSONPatchOperationType[];
}): void {
    if (jsonDataAreEqual({ first, second })) return;
    if (Array.isArray(first) && Array.isArray(second)) {
        diffArray({ first, second, segments, operations });
        return;
    }

    if (isPlainObjectValue(first) && isPlainObjectValue(second)) {
        diffObject({ first, second, segments, operations });
        return;
    }

    operations.push(replaceOperation({ segments, value: second }));
}

/**
 * Compares two plain objects by own enumerable key.
 *
 * Keys only in `first` are removed. Keys only in `second` are added. Keys
 * in both are compared. Dangerous keys are read as own data.
 */
function diffObject({
    first,
    second,
    segments,
    operations,
}: {
    first: object;
    second: object;
    segments: readonly PathSegmentType[];
    operations: JSONPatchOperationType[];
}): void {
    for (const key of Object.keys(first)) {
        if (!Object.hasOwn(second, key)) {
            operations.push(removeOperation([...segments, key]));
            continue;
        }

        diffNode({
            first: readOwnProperty({ value: first, key }),
            second: readOwnProperty({ value: second, key }),
            segments: [...segments, key],
            operations,
        });
    }

    for (const key of Object.keys(second)) {
        if (Object.hasOwn(first, key)) {
            continue;
        }

        operations.push(
            addOperation({
                segments: [...segments, key],
                value: readOwnProperty({ value: second, key }),
            }),
        );
    }
}

/**
 * A `"replace"` operation at `segments`.
 *
 * @param value - The replacement value. A clone is stored.
 */
function replaceOperation({
    segments,
    value,
}: {
    segments: readonly PathSegmentType[];
    value: unknown;
}): JSONPatchOperationType {
    return {
        op: "replace",
        path: pointerFrom(segments),
        value: cloneJSONData(value),
    };
}

/** A `"remove"` operation at `segments`. */
function removeOperation(
    segments: readonly PathSegmentType[],
): JSONPatchOperationType {
    return { op: "remove", path: pointerFrom(segments) };
}

/**
 * An `"add"` operation at `segments`.
 *
 * @param value - The value to add. A clone is stored.
 */
function addOperation({
    segments,
    value,
}: {
    segments: readonly PathSegmentType[];
    value: unknown;
}): JSONPatchOperationType {
    return {
        op: "add",
        path: pointerFrom(segments),
        value: cloneJSONData(value),
    };
}

/**
 * Formats `segments` as a JSON Pointer.
 *
 * The segments this file builds are strings and safe indexes, which always
 * format.
 */
function pointerFrom(segments: readonly PathSegmentType[]): string {
    return formatJSONPointerText(segments) as string;
}
