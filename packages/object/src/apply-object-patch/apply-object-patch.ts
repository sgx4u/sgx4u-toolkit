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
 * @returns The patched value, or `undefined` when the patch is invalid or removes the root.
 */
export function applyObjectPatch(
    applyObjectPatchArguments: ApplyObjectPatchArgumentsType,
): unknown {
    if (!isObjectDiff(applyObjectPatchArguments.patch)) return undefined;

    return applyDiff({
        object: applyObjectPatchArguments.object,
        patch: applyObjectPatchArguments.patch,
    });
}
