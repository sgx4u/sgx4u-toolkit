import { readArgumentRecord } from "../utils/argument-record.util.js";
import { applyDiff, isObjectDiff } from "../utils/object-diff.util.js";
import type { ApplyObjectPatchArgumentsType } from "./apply-object-patch.type.js";

/**
 * Applies a structural diff without mutating `object`.
 *
 * `"unchanged"` returns `object`. `"added"` and `"changed"` return the new
 * value. `"removed"` returns `undefined`. An object diff copies the object
 * and applies each property. An array diff rebuilds by original index:
 * removed indexes are omitted, added indexes are inserted, and the other
 * indexes are kept. An invalid patch returns `undefined`.
 *
 * A missing or non-object arguments value returns `undefined`.
 *
 * @returns The patched value, or `undefined` when the patch is invalid or removes the root.
 */
export function applyObjectPatch(
    applyObjectPatchArguments: ApplyObjectPatchArgumentsType,
): unknown {
    const resolved = readArgumentRecord<ApplyObjectPatchArgumentsType>(
        applyObjectPatchArguments,
    );
    if (resolved === undefined) return undefined;

    if (!isObjectDiff(resolved.patch)) return undefined;

    return applyDiff({
        functionName: "applyObjectPatch",
        object: resolved.object,
        patch: resolved.patch,
    });
}
