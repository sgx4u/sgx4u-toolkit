import { readArgumentRecord } from "../utils/argument-record.util.js";
import { applyDiff, isObjectDiff } from "../utils/object-diff.util.js";
import type { ObjectDiffType } from "../types/object-diff.type.js";
import { writeOwnProperty } from "../utils/dangerous-key.util.js";
import type { RevertObjectPatchArgumentsType } from "./revert-object-patch.type.js";

/**
 * Undoes a structural diff without mutating `object`.
 *
 * Added becomes removed, removed becomes added, and changed swaps `from`
 * with `to`. Nested object and array diffs are inverted the same way, then
 * applied. An invalid patch returns `undefined`.
 *
 * A missing or non-object arguments value returns `undefined`.
 *
 * @returns The restored value, or `undefined` when the patch is invalid or the inverse removes the root.
 */
export function revertObjectPatch(
    revertObjectPatchArguments: RevertObjectPatchArgumentsType,
): unknown {
    const resolved = readArgumentRecord<RevertObjectPatchArgumentsType>(
        revertObjectPatchArguments,
    );
    if (resolved === undefined) return undefined;

    if (!isObjectDiff(resolved.patch)) return undefined;

    return applyDiff({
        functionName: "revertObjectPatch",
        object: resolved.object,
        patch: invertDiff(resolved.patch),
    });
}

/**
 * Builds the inverse of a valid diff.
 *
 * @param diff - A diff that has already been validated.
 */
function invertDiff(diff: ObjectDiffType): ObjectDiffType {
    switch (diff.kind) {
        case "unchanged":
            return { kind: "unchanged" };
        case "added":
            return { kind: "removed", value: diff.value };
        case "removed":
            return { kind: "added", value: diff.value };
        case "changed":
            return { kind: "changed", from: diff.to, to: diff.from };
        case "object":
            return {
                kind: "object",
                properties: invertProperties(diff.properties),
            };
        case "array":
            return { kind: "array", items: invertItems(diff.items) };
    }
}

/** Inverts each property diff. */
function invertProperties(
    properties: Record<string, ObjectDiffType>,
): Record<string, ObjectDiffType> {
    const inverted = Object.create(null) as Record<string, ObjectDiffType>;
    for (const [key, diff] of Object.entries(properties)) {
        writeOwnProperty({
            functionName: "revertObjectPatch",
            target: inverted,
            key,
            value: invertDiff(diff),
            prototypeKeys: "keep",
        });
    }

    return inverted;
}

/** Inverts each array-index diff. */
function invertItems(
    items: Array<{ index: number; diff: ObjectDiffType }>,
): Array<{ index: number; diff: ObjectDiffType }> {
    const inverted: Array<{ index: number; diff: ObjectDiffType }> = [];
    for (const item of items) {
        inverted.push({ diff: invertDiff(item.diff), index: item.index });
    }

    return inverted;
}
