import { prototypeKeyValues } from "../constants/object-options.constants.js";
import type { PrototypeKeysType } from "../types/object-config.type.js";
import type { JSONPatchOperationType } from "../types/json-patch.type.js";
import type { PathSegmentType } from "../types/path.type.js";
import {
    copyEnumerableProperties,
    isDangerousKey,
    readOwnProperty,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { formatExpectedError } from "@sgx4u/internal";
import { readChoice } from "../utils/describe-received.util.js";

import { cloneJSONData, jsonDataAreEqual } from "../utils/json-data.util.js";
import {
    jsonPatchIssue,
    readJSONPatchOperations,
} from "../utils/json-patch.util.js";
import {
    arrayIndexFromSegment,
    parseJSONPointerText,
} from "../utils/path-text.util.js";
import {
    isObjectLikeValue,
    isPlainObjectValue,
} from "../utils/value-kind.util.js";
import type { ApplyJSONPatchArgumentsType } from "./apply-json-patch.type.js";

type EditSuccessType = {
    ok: true;
    value: unknown;
};

type EditFailureType = {
    ok: false;
};

type EditResultType = EditSuccessType | EditFailureType;

/**
 * Applies an RFC 6902 JSON Patch without mutating `object`.
 *
 * Operations are checked before any edit, so a malformed operation throws
 * `RangeError` even when an earlier operation would have succeeded. A failed
 * `"test"`, or a missing target while `strict` is `true`, returns `undefined`
 * and discards the copy. `strict: false` skips a missing target for `"add"`,
 * `"remove"`, `"replace"`, `"move"`, and `"copy"` and continues.
 *
 * `"add"` on `""` replaces the document. An array token `"-"` appends. An
 * array index `"add"` inserts and shifts later items. `"replace"` overwrites
 * an existing element. `"move"` is a `"remove"` of `from` followed by an
 * `"add"` at `path`, so indexes are read after the removal. Moving a location
 * into its own child returns `undefined`.
 *
 * Dangerous segments use `prototypeKeys`. `"skip"` leaves the document
 * unchanged for that operation and does not read or write `Object.prototype`.
 * Inserted values are cloned.
 *
 * `undefined` means the patch failed. A successful result of `undefined` is
 * not distinguished from failure.
 *
 * @throws {@link TypeError} When `applyJSONPatchArguments` is not a plain object.
 * @throws {@link RangeError} When the patch is malformed, `strict` is not a boolean, or `prototypeKeys` is unknown.
 * @throws {@link RangeError} When `prototypeKeys` is `"throw"` and a segment is dangerous.
 */
export function applyJSONPatch(
    applyJSONPatchArguments: ApplyJSONPatchArgumentsType,
): unknown {
    if (!isPlainObjectValue(applyJSONPatchArguments)) {
        throw new TypeError(
            formatExpectedError(
                "applyJSONPatch",
                "applyJSONPatchArguments",
                "a plain object",
                applyJSONPatchArguments,
            ),
        );
    }

    const issue = jsonPatchIssue(
        applyJSONPatchArguments.patch,
        "applyJSONPatch",
    );
    if (issue !== undefined) {
        throw new RangeError(issue);
    }

    const strict = readStrict(applyJSONPatchArguments.strict);
    const prototypeKeys = readChoice({
        functionName: "applyJSONPatch",
        value: applyJSONPatchArguments.prototypeKeys,
        name: "prototypeKeys",
        allowed: prototypeKeyValues,
        fallback: "skip",
    });
    const patch = readJSONPatchOperations(applyJSONPatchArguments.patch);
    let current = applyJSONPatchArguments.object;
    for (const operation of patch) {
        const step = applyOperation({
            current,
            operation,
            strict,
            prototypeKeys,
        });
        if (!step.ok) return undefined;

        current = step.value;
    }

    return current;
}

/**
 * Reads `strict`. Omitted means `true`.
 *
 * @throws {@link RangeError} When `value` is present and is not a boolean.
 */
function readStrict(value: unknown): boolean {
    if (value === undefined) return true;
    if (typeof value === "boolean") return value;

    throw new RangeError(
        formatExpectedError("applyJSONPatch", "strict", "a boolean", value),
    );
}

/**
 * Applies one operation to a copy of `current`.
 *
 * @param operation - A well-formed operation.
 * @param strict - Whether a missing target fails the patch.
 * @param prototypeKeys - How dangerous segments are written.
 * @returns The next document, or a failure.
 * @throws {@link RangeError} When a dangerous segment is rejected.
 */
function applyOperation({
    current,
    operation,
    strict,
    prototypeKeys,
}: {
    current: unknown;
    operation: JSONPatchOperationType;
    strict: boolean;
    prototypeKeys: PrototypeKeysType;
}): EditResultType {
    const segments = pointerSegments(operation.path);
    switch (operation.op) {
        case "add":
            return allowMissing({
                result: applyAdd({
                    root: current,
                    segments,
                    value: operation.value,
                    prototypeKeys,
                }),
                current,
                strict,
            });
        case "remove":
            return allowMissing({
                result: applyRemove({ root: current, segments, prototypeKeys }),
                current,
                strict,
            });
        case "replace":
            return allowMissing({
                result: applyReplace({
                    root: current,
                    segments,
                    value: operation.value,
                    prototypeKeys,
                }),
                current,
                strict,
            });
        case "move":
            return applyMove({
                root: current,
                operation,
                strict,
                prototypeKeys,
            });
        case "copy":
            return applyCopy({
                root: current,
                operation,
                strict,
                prototypeKeys,
            });
        case "test":
            return applyTest({
                root: current,
                segments,
                value: operation.value,
                prototypeKeys,
            });
    }
}

/**
 * Parses a pointer that `jsonPatchIssue` already accepted.
 *
 * Every `path` is a valid pointer, and so is the `from` of `"move"` and
 * `"copy"`, so the parse always succeeds for the callers here.
 *
 * @returns The segments.
 */
function pointerSegments(pointer: string | undefined): PathSegmentType[] {
    return parseJSONPointerText(pointer as string) as PathSegmentType[];
}

/**
 * Turns a missing-target failure into a skipped success when `strict` is false.
 *
 * @returns `result`, or `current` when a non-strict edit missed.
 */
function allowMissing({
    result,
    current,
    strict,
}: {
    result: EditResultType;
    current: unknown;
    strict: boolean;
}): EditResultType {
    if (result.ok || strict) return result;

    return succeeded(current);
}

/**
 * Adds `value` at `segments`.
 *
 * An empty pointer replaces the document.
 *
 * @param value - The value to insert. It is cloned.
 * @param prototypeKeys - How a dangerous key is written.
 * @returns The edited document, or a failure when the parent is missing.
 */
function applyAdd({
    root,
    segments,
    value,
    prototypeKeys,
}: {
    root: unknown;
    segments: readonly PathSegmentType[];
    value: unknown;
    prototypeKeys: PrototypeKeysType;
}): EditResultType {
    if (segments.length === 0) return succeeded(cloneJSONData(value));

    return descend({
        current: root,
        segments,
        prototypeKeys,
        leaf: (container, segment) =>
            editChild({
                container,
                segment,
                mode: "add",
                value,
                prototypeKeys,
            }),
    });
}

/**
 * Removes the value at `segments`.
 *
 * Removing the document itself fails. An array index is spliced out.
 *
 * @param prototypeKeys - How a dangerous key is treated.
 * @returns The edited document, or a failure when the target is missing.
 */
function applyRemove({
    root,
    segments,
    prototypeKeys,
}: {
    root: unknown;
    segments: readonly PathSegmentType[];
    prototypeKeys: PrototypeKeysType;
}): EditResultType {
    if (segments.length === 0) return failed();

    return descend({
        current: root,
        segments,
        prototypeKeys,
        leaf: (container, segment) =>
            editChild({
                container,
                segment,
                mode: "remove",
                value: undefined,
                prototypeKeys,
            }),
    });
}

/**
 * Replaces the value at `segments`.
 *
 * An empty pointer replaces the document. The target must already exist.
 *
 * @param value - The replacement. It is cloned.
 * @param prototypeKeys - How a dangerous key is written.
 * @returns The edited document, or a failure when the target is missing.
 */
function applyReplace({
    root,
    segments,
    value,
    prototypeKeys,
}: {
    root: unknown;
    segments: readonly PathSegmentType[];
    value: unknown;
    prototypeKeys: PrototypeKeysType;
}): EditResultType {
    if (segments.length === 0) return succeeded(cloneJSONData(value));

    return descend({
        current: root,
        segments,
        prototypeKeys,
        leaf: (container, segment) =>
            editChild({
                container,
                segment,
                mode: "replace",
                value,
                prototypeKeys,
            }),
    });
}

/**
 * Moves `from` to `path`.
 *
 * The value is removed first. `path` is then applied to that result, matching
 * RFC 6902. A `from` that is a proper prefix of `path` always fails.
 *
 * @param operation - The move operation. `from` was validated.
 * @param strict - Whether a missing source or target fails the patch.
 * @param prototypeKeys - How dangerous keys are written.
 * @returns The edited document, or a failure.
 */
function applyMove({
    root,
    operation,
    strict,
    prototypeKeys,
}: {
    root: unknown;
    operation: JSONPatchOperationType;
    strict: boolean;
    prototypeKeys: PrototypeKeysType;
}): EditResultType {
    const from = pointerSegments(operation.from);
    const path = pointerSegments(operation.path);
    if (isProperPrefix({ prefix: from, path })) return failed();

    const source = readPointer({ root, segments: from, prototypeKeys });
    if (!source.ok) return strict ? failed() : succeeded(root);

    const removed = applyRemove({ root, segments: from, prototypeKeys });
    if (!removed.ok) return strict ? failed() : succeeded(root);

    const added = applyAdd({
        root: removed.value,
        segments: path,
        value: source.value,
        prototypeKeys,
    });
    if (!added.ok) return strict ? failed() : succeeded(root);

    return added;
}

/**
 * Copies `from` onto `path`.
 *
 * The source stays in place. The inserted value is a clone.
 *
 * @param operation - The copy operation. `from` was validated.
 * @param strict - Whether a missing source or target fails the patch.
 * @param prototypeKeys - How dangerous keys are written.
 * @returns The edited document, or a failure.
 */
function applyCopy({
    root,
    operation,
    strict,
    prototypeKeys,
}: {
    root: unknown;
    operation: JSONPatchOperationType;
    strict: boolean;
    prototypeKeys: PrototypeKeysType;
}): EditResultType {
    const from = pointerSegments(operation.from);
    const path = pointerSegments(operation.path);

    const source = readPointer({ root, segments: from, prototypeKeys });
    if (!source.ok) return strict ? failed() : succeeded(root);

    const added = applyAdd({
        root,
        segments: path,
        value: source.value,
        prototypeKeys,
    });
    if (!added.ok) return strict ? failed() : succeeded(root);

    return added;
}

/**
 * Checks the value at `segments` without editing.
 *
 * A missing path fails even when `strict` is `false`.
 *
 * @param prototypeKeys - How a dangerous key is read.
 * @returns `root` when the value matches, otherwise a failure.
 */
function applyTest({
    root,
    segments,
    value,
    prototypeKeys,
}: {
    root: unknown;
    segments: readonly PathSegmentType[];
    value: unknown;
    prototypeKeys: PrototypeKeysType;
}): EditResultType {
    const found = readPointer({ root, segments, prototypeKeys });
    if (!found.ok || !jsonDataAreEqual({ first: found.value, second: value })) {
        return failed();
    }

    return succeeded(root);
}

/** A successful edit. */
function succeeded(value: unknown): EditSuccessType {
    return { ok: true, value };
}

/**
 * Edits the parent named by the last segment, copying ancestors.
 *
 * A skipped dangerous segment leaves `current` in place. A thrown dangerous
 * segment raises before the caller keeps a copy.
 *
 * @param prototypeKeys - How dangerous keys are written.
 * @returns The edited value, or a failure when a parent is missing.
 * @throws {@link RangeError} When a dangerous segment is rejected.
 */
function descend({
    current,
    segments,
    prototypeKeys,
    leaf,
}: {
    current: unknown;
    segments: readonly PathSegmentType[];
    prototypeKeys: PrototypeKeysType;
    leaf: (container: unknown, segment: PathSegmentType) => EditResultType;
}): EditResultType {
    return descendAt({ current, segments, index: 0, prototypeKeys, leaf });
}

/**
 * Adds, replaces, or removes the child named by `segment`.
 *
 * An array `"add"` splices. `"-"` appends. An index past `length` fails.
 * `"replace"` and `"remove"` require an existing element. An object `"add"`
 * creates or overwrites the key. The input is not mutated.
 *
 * @param value - The value for `"add"` and `"replace"`. Ignored by `"remove"`.
 * @param prototypeKeys - How a dangerous key is written.
 * @returns The new parent, or a failure when the child cannot be edited.
 */
function editChild({
    container,
    segment,
    mode,
    value,
    prototypeKeys,
}: {
    container: unknown;
    segment: PathSegmentType;
    mode: "add" | "replace" | "remove";
    value: unknown;
    prototypeKeys: PrototypeKeysType;
}): EditResultType {
    if (Array.isArray(container)) {
        return editArray({ container, segment, mode, value });
    }

    if (!isObjectLikeValue(container)) return failed();
    if (mode !== "add" && !Object.hasOwn(container, segment)) return failed();

    const copy = copyEnumerableProperties({
        functionName: "applyJSONPatch",
        source: container,
        prototypeKeys: "keep",
    });
    if (mode === "remove") {
        Reflect.deleteProperty(copy, segment);
        return succeeded(copy);
    }

    writeOwnProperty({
        functionName: "applyJSONPatch",
        target: copy,
        key: segment,
        value: cloneJSONData(value),
        prototypeKeys,
    });
    return succeeded(copy);
}

/**
 * A failed edit. The caller discards any copy.
 */
function failed(): EditFailureType {
    return { ok: false };
}

/**
 * Whether `prefix` names a parent of `path`.
 *
 * The empty pointer is a prefix of every longer pointer.
 */
function isProperPrefix({
    prefix,
    path,
}: {
    prefix: readonly PathSegmentType[];
    path: readonly PathSegmentType[];
}): boolean {
    if (prefix.length >= path.length) return false;

    for (let index = 0; index < prefix.length; index += 1) {
        if (prefix[index] !== path[index]) return false;
    }

    return true;
}

/**
 * Reads `segments` without copying.
 *
 * An empty pointer returns `root`. A skipped dangerous segment is missing.
 *
 * @param prototypeKeys - How a dangerous key is read.
 * @throws {@link RangeError} When a dangerous segment is rejected.
 */
function readPointer({
    root,
    segments,
    prototypeKeys,
}: {
    root: unknown;
    segments: readonly PathSegmentType[];
    prototypeKeys: PrototypeKeysType;
}): EditResultType {
    let current = root;
    for (const segment of segments) {
        if (guardSegment({ segment, prototypeKeys }) === "skip") {
            return failed();
        }

        const child = readChild({ container: current, segment });
        if (!child.ok) return failed();

        current = child.value;
    }

    return succeeded(current);
}

/**
 * Edits `segments` starting at `index`.
 *
 * @param prototypeKeys - How dangerous keys are written.
 * @throws {@link RangeError} When a dangerous segment is rejected.
 */
function descendAt({
    current,
    segments,
    index,
    prototypeKeys,
    leaf,
}: {
    current: unknown;
    segments: readonly PathSegmentType[];
    index: number;
    prototypeKeys: PrototypeKeysType;
    leaf: (container: unknown, segment: PathSegmentType) => EditResultType;
}): EditResultType {
    const segment = segments[index] as PathSegmentType;
    if (guardSegment({ segment, prototypeKeys }) === "skip") {
        return succeeded(current);
    }

    if (index === segments.length - 1) return leaf(current, segment);

    const child = readChild({ container: current, segment });
    if (!child.ok) return failed();

    const nested = descendAt({
        current: child.value,
        segments,
        index: index + 1,
        prototypeKeys,
        leaf,
    });
    if (!nested.ok) return nested;
    if (nested.value === child.value) return succeeded(current);

    return assignChild({
        container: current,
        segment,
        childValue: nested.value,
    });
}

/**
 * Edits an array index or appends with `"-"`.
 *
 * @param container - The parent array. It is not mutated.
 * @param value - The value for `"add"` and `"replace"`.
 * @returns The new array, or a failure when the index is illegal.
 */
function editArray({
    container,
    segment,
    mode,
    value,
}: {
    container: unknown[];
    segment: PathSegmentType;
    mode: "add" | "replace" | "remove";
    value: unknown;
}): EditResultType {
    if (mode === "add" && segment === "-") {
        const copy = container.slice();
        copy.push(cloneJSONData(value));
        return succeeded(copy);
    }

    const index = arrayIndexFromSegment(segment);
    const missing =
        index === undefined ||
        (mode === "add"
            ? index > container.length
            : !Object.hasOwn(container, index));
    if (missing || index === undefined) return failed();

    const copy = container.slice();
    if (mode === "remove") {
        copy.splice(index, 1);
    } else if (mode === "add") {
        copy.splice(index, 0, cloneJSONData(value));
    } else {
        copy[index] = cloneJSONData(value);
    }

    return succeeded(copy);
}

/**
 * Rejects or skips a dangerous segment.
 *
 * @returns `"skip"` when the segment must not be walked, otherwise `"write"`.
 * @throws {@link RangeError} When `prototypeKeys` is `"throw"` and `segment` is dangerous.
 */
function guardSegment({
    segment,
    prototypeKeys,
}: {
    segment: PathSegmentType;
    prototypeKeys: PrototypeKeysType;
}): "skip" | "write" {
    if (!isDangerousKey(segment)) return "write";
    if (prototypeKeys === "throw") {
        throw new RangeError(
            `applyJSONPatch: expected no dangerous key when "prototypeKeys" is "throw", but received "${String(segment)}."`,
        );
    }

    if (prototypeKeys === "skip") return "skip";

    return "write";
}

/**
 * Reads an own child. Inherited properties, including `__proto__`, do not match.
 *
 * @returns The child, or a failure when it is missing.
 */
function readChild({
    container,
    segment,
}: {
    container: unknown;
    segment: PathSegmentType;
}): EditResultType {
    if (Array.isArray(container)) {
        const index = arrayIndexFromSegment(segment);
        if (index === undefined || !Object.hasOwn(container, index)) {
            return failed();
        }

        return succeeded(container[index]);
    }

    if (!isObjectLikeValue(container) || !Object.hasOwn(container, segment)) {
        return failed();
    }

    return succeeded(readOwnProperty({ value: container, key: segment }));
}

/** Copies `container` and stores `childValue` at `segment`. */
function assignChild({
    container,
    segment,
    childValue,
}: {
    container: unknown;
    segment: PathSegmentType;
    childValue: unknown;
}): EditResultType {
    if (Array.isArray(container)) {
        const copy = container.slice();
        copy[segment as number] = childValue;
        return succeeded(copy);
    }

    const copy = copyEnumerableProperties({
        functionName: "applyJSONPatch",
        source: container as object,
        prototypeKeys: "keep",
    });
    writeOwnProperty({
        functionName: "applyJSONPatch",
        target: copy,
        key: segment,
        value: childValue,
        prototypeKeys: "keep",
    });
    return succeeded(copy);
}
