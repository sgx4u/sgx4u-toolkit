import { applyJSONMergePatch } from "../apply-json-merge-patch/apply-json-merge-patch.js";
import type { ApplyJSONMergePatchArgumentsType } from "../apply-json-merge-patch/apply-json-merge-patch.type.js";
import { applyJSONPatch } from "../apply-json-patch/apply-json-patch.js";
import type { ApplyJSONPatchArgumentsType } from "../apply-json-patch/apply-json-patch.type.js";
import { createJSONMergePatch } from "../create-json-merge-patch/create-json-merge-patch.js";
import { createJSONPatch } from "../create-json-patch/create-json-patch.js";
import { formatJSONPointer } from "../format-json-pointer/format-json-pointer.js";
import { isValidJSONPatch } from "../is-valid-json-patch/is-valid-json-patch.js";
import { parseJSONPointer } from "../parse-json-pointer/parse-json-pointer.js";
import type { ObjectConfigType } from "../types/object-config.type.js";
import { readObjectConfig } from "../utils/object-config.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";
import type { ObjectJSONPatchType } from "./create-object-json-patch.type.js";

/**
 * Builds a frozen JSON Patch API with `config` bound in.
 *
 * `prototypeKeys` is the default for `applyJSONPatch` and
 * `applyJSONMergePatch`. A `prototypeKeys` on a call replaces it. `pathStyle`
 * and `pathDelimiter` are validated so a shared config fails here the same
 * way it fails for path functions. Patch paths stay JSON Pointers, so those
 * two options do not change parsing. Unknown config keys, `keyCase`,
 * `emptyValues`, `locale`, and `maxDepth` are ignored.
 *
 * Each call returns its own functions. There is no module-level config.
 * Two instances do not affect each other.
 *
 * @param config - Defaults for the bound apply functions. Omitted means `"skip"`.
 * @throws {@link TypeError} When `config` is present and is not a plain object.
 * @throws {@link RangeError} When a checked option is invalid, including an empty `pathDelimiter`.
 */
export function createObjectJSONPatch(
    config?: ObjectConfigType,
): ObjectJSONPatchType {
    const prototypeKeys = readObjectConfig(
        config,
        "createObjectJSONPatch",
    ).prototypeKeys;

    function applyJSONPatchBound(
        createObjectJSONPatchArguments: ApplyJSONPatchArgumentsType,
    ): unknown {
        if (
            !isPlainObjectValue(createObjectJSONPatchArguments) ||
            createObjectJSONPatchArguments.prototypeKeys !== undefined
        ) {
            return applyJSONPatch(createObjectJSONPatchArguments);
        }

        return applyJSONPatch({
            ...createObjectJSONPatchArguments,
            prototypeKeys,
        });
    }

    function applyJSONMergePatchBound(
        createObjectJSONPatchArguments: ApplyJSONMergePatchArgumentsType,
    ): unknown {
        if (
            !isPlainObjectValue(createObjectJSONPatchArguments) ||
            createObjectJSONPatchArguments.prototypeKeys !== undefined
        ) {
            return applyJSONMergePatch(createObjectJSONPatchArguments);
        }

        return applyJSONMergePatch({
            ...createObjectJSONPatchArguments,
            prototypeKeys,
        });
    }

    return Object.freeze({
        applyJSONMergePatch: applyJSONMergePatchBound,
        applyJSONPatch: applyJSONPatchBound,
        createJSONMergePatch,
        createJSONPatch,
        formatJSONPointer,
        isValidJSONPatch,
        parseJSONPointer,
    });
}
