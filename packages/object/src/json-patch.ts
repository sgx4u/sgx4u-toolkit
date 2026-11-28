/**
 * JSON Patch and JSON Merge Patch entry.
 *
 * The root entry does not re-export this module.
 */
export { applyJSONMergePatch } from "./apply-json-merge-patch/apply-json-merge-patch.js";
export type { ApplyJSONMergePatchArgumentsType } from "./apply-json-merge-patch/apply-json-merge-patch.type.js";
export { applyJSONPatch } from "./apply-json-patch/apply-json-patch.js";
export type { ApplyJSONPatchArgumentsType } from "./apply-json-patch/apply-json-patch.type.js";
export { createJSONMergePatch } from "./create-json-merge-patch/create-json-merge-patch.js";
export type { CreateJSONMergePatchArgumentsType } from "./create-json-merge-patch/create-json-merge-patch.type.js";
export { createJSONPatch } from "./create-json-patch/create-json-patch.js";
export type { CreateJSONPatchArgumentsType } from "./create-json-patch/create-json-patch.type.js";
export { createObjectJSONPatch } from "./create-object-json-patch/create-object-json-patch.js";
export type { ObjectJSONPatchType } from "./create-object-json-patch/create-object-json-patch.type.js";
export { formatJSONPointer } from "./format-json-pointer/format-json-pointer.js";
export { isValidJSONPatch } from "./is-valid-json-patch/is-valid-json-patch.js";
export { parseJSONPointer } from "./parse-json-pointer/parse-json-pointer.js";
export type { JSONPatchOperationType } from "./types/json-patch.type.js";
export type {
    JSONArrayType,
    JSONObjectType,
    JSONValueType,
} from "./types/json-value.type.js";
