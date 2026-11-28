/**
 * Public entry for `@sgx4u/object`.
 *
 * JSON Patch and canonical hashing stay on `@sgx4u/object/json-patch` and
 * `@sgx4u/object/hash`. This module does not import them.
 */
export { applyObjectPatch } from "./apply-object-patch/apply-object-patch.js";
export type { ApplyObjectPatchParamsType } from "./apply-object-patch/apply-object-patch.type.js";
export { applyPathUpdates } from "./apply-path-updates/apply-path-updates.js";
export type {
    ApplyPathUpdatesParamsType,
    PathUpdateType,
} from "./apply-path-updates/apply-path-updates.type.js";
export { assign } from "./assign/assign.js";
export type { AssignParamsType } from "./assign/assign.type.js";
export { clone } from "./clone/clone.js";
export { cloneDeep } from "./clone-deep/clone-deep.js";
export type { CloneDeepParamsType } from "./clone-deep/clone-deep.type.js";
export {
    cloneContinue,
    cloneDeepWith,
} from "./clone-deep-with/clone-deep-with.js";
export type { CloneDeepWithParamsType } from "./clone-deep-with/clone-deep-with.type.js";
export { convertKeys } from "./convert-keys/convert-keys.js";
export type { ConvertKeysParamsType } from "./convert-keys/convert-keys.type.js";
export { createEmptyObject } from "./create-empty-object/create-empty-object.js";
export type { CreateEmptyObjectParamsType } from "./create-empty-object/create-empty-object.type.js";
export { createObject } from "./create-object/create-object.js";
export type { ObjectInstanceType } from "./create-object/create-object.type.js";
export { defaults } from "./defaults/defaults.js";
export type { DefaultsParamsType } from "./defaults/defaults.type.js";
export { defaultsDeep } from "./defaults-deep/defaults-deep.js";
export type { DefaultsDeepParamsType } from "./defaults-deep/defaults-deep.type.js";
export { diffObjects } from "./diff-objects/diff-objects.js";
export type { DiffObjectsParamsType } from "./diff-objects/diff-objects.type.js";
export { evolve } from "./evolve/evolve.js";
export type { EvolveParamsType, EvolveRuleType } from "./evolve/evolve.type.js";
export { findKey } from "./find-key/find-key.js";
export type { FindKeyParamsType } from "./find-key/find-key.type.js";
export { findLastKey } from "./find-last-key/find-last-key.js";
export type { FindLastKeyParamsType } from "./find-last-key/find-last-key.type.js";
export { findPath } from "./find-path/find-path.js";
export type { FindPathParamsType } from "./find-path/find-path.type.js";
export { findValue } from "./find-value/find-value.js";
export type { FindValueParamsType } from "./find-value/find-value.type.js";
export { flattenObject } from "./flatten-object/flatten-object.js";
export type {
    FlattenArraysType,
    FlattenObjectParamsType,
} from "./flatten-object/flatten-object.type.js";
export { formatObjectPath } from "./format-object-path/format-object-path.js";
export type { FormatObjectPathParamsType } from "./format-object-path/format-object-path.type.js";
export { freezeDeep } from "./freeze-deep/freeze-deep.js";
export type { FreezeDeepParamsType } from "./freeze-deep/freeze-deep.type.js";
export { fromMap } from "./from-map/from-map.js";
export { fromObjectEntries } from "./from-object-entries/from-object-entries.js";
export { getObjectEntries } from "./get-object-entries/get-object-entries.js";
export { getObjectKeys } from "./get-object-keys/get-object-keys.js";
export type { ObjectKeyListParamsType } from "./get-object-keys/get-object-keys.type.js";
export { getObjectSize } from "./get-object-size/get-object-size.js";
export type { GetObjectSizeParamsType } from "./get-object-size/get-object-size.type.js";
export { getObjectValues } from "./get-object-values/get-object-values.js";
export { getPath } from "./get-path/get-path.js";
export type {
    GetPathParamsType,
    GetPathResultType,
} from "./get-path/get-path.type.js";
export { getPaths } from "./get-paths/get-paths.js";
export type { GetPathsParamsType } from "./get-paths/get-paths.type.js";
export { hasCircularReference } from "./has-circular-reference/has-circular-reference.js";
export { hasKey } from "./has-key/has-key.js";
export type { HasKeyParamsType } from "./has-key/has-key.type.js";
export { hasOwnKey } from "./has-own-key/has-own-key.js";
export type { HasOwnKeyParamsType } from "./has-own-key/has-own-key.type.js";
export { hasPath } from "./has-path/has-path.js";
export type { HasPathParamsType } from "./has-path/has-path.type.js";
export { invert } from "./invert/invert.js";
export type {
    DuplicateValuesType,
    InvertParamsType,
    InvertResultType,
} from "./invert/invert.type.js";
export { invertBy } from "./invert-by/invert-by.js";
export type { InvertByParamsType } from "./invert-by/invert-by.type.js";
export { isDeepFrozen } from "./is-deep-frozen/is-deep-frozen.js";
export { isEmptyObject } from "./is-empty-object/is-empty-object.js";
export { isEqual } from "./is-equal/is-equal.js";
export type { IsEqualParamsType } from "./is-equal/is-equal.type.js";
export { isEqualWith } from "./is-equal-with/is-equal-with.js";
export type { IsEqualWithParamsType } from "./is-equal-with/is-equal-with.type.js";
export { isFrozenObject } from "./is-frozen-object/is-frozen-object.js";
export { isJSONArray } from "./is-json-array/is-json-array.js";
export { isJSONObject } from "./is-json-object/is-json-object.js";
export { isJSONValue } from "./is-json-value/is-json-value.js";
export { isMap } from "./is-map/is-map.js";
export { isMatch } from "./is-match/is-match.js";
export type { IsMatchParamsType } from "./is-match/is-match.type.js";
export { isMatchWith } from "./is-match-with/is-match-with.js";
export type { IsMatchWithParamsType } from "./is-match-with/is-match-with.type.js";
export { isNullPrototypeObject } from "./is-null-prototype-object/is-null-prototype-object.js";
export { isObjectLike } from "./is-object-like/is-object-like.js";
export { isPlainObject } from "./is-plain-object/is-plain-object.js";
export { isSet } from "./is-set/is-set.js";
export { isShallowEqual } from "./is-shallow-equal/is-shallow-equal.js";
export type { IsShallowEqualParamsType } from "./is-shallow-equal/is-shallow-equal.type.js";
export { isValidJSON } from "./is-valid-json/is-valid-json.js";
export { isWeakMap } from "./is-weak-map/is-weak-map.js";
export { isWeakSet } from "./is-weak-set/is-weak-set.js";
export { listCircularPaths } from "./list-circular-paths/list-circular-paths.js";
export type { ListCircularPathsParamsType } from "./list-circular-paths/list-circular-paths.type.js";
export { mapEntries, mapSkip } from "./map-entries/map-entries.js";
export type {
    EntryMapperType,
    MapEntriesParamsType,
    MapSkipType,
} from "./map-entries/map-entries.type.js";
export { mapKeys } from "./map-keys/map-keys.js";
export type {
    KeyMapperType,
    MapKeysParamsType,
} from "./map-keys/map-keys.type.js";
export { mapValues } from "./map-values/map-values.js";
export type {
    MapValuesParamsType,
    ValueMapperType,
} from "./map-values/map-values.type.js";
export { maskValues } from "./mask-values/mask-values.js";
export type { MaskValuesParamsType } from "./mask-values/mask-values.type.js";
export { mergeDeep } from "./merge-deep/merge-deep.js";
export type { MergeDeepParamsType } from "./merge-deep/merge-deep.type.js";
export { omit } from "./omit/omit.js";
export type { OmitParamsType } from "./omit/omit.type.js";
export { omitBy } from "./omit-by/omit-by.js";
export type { OmitByParamsType } from "./omit-by/omit-by.type.js";
export { omitPaths } from "./omit-paths/omit-paths.js";
export type { OmitPathsParamsType } from "./omit-paths/omit-paths.type.js";
export { parseJSON } from "./parse-json/parse-json.js";
export type {
    JSONReviverType,
    ParseJSONParamsType,
} from "./parse-json/parse-json.type.js";
export { parseObjectPath } from "./parse-object-path/parse-object-path.js";
export type { ParseObjectPathParamsType } from "./parse-object-path/parse-object-path.type.js";
export { pick } from "./pick/pick.js";
export type { PickParamsType } from "./pick/pick.type.js";
export { pickBy } from "./pick-by/pick-by.js";
export type { PickByParamsType } from "./pick-by/pick-by.type.js";
export { pickPaths } from "./pick-paths/pick-paths.js";
export type { PickPathsParamsType } from "./pick-paths/pick-paths.type.js";
export { preventExtensionsDeep } from "./prevent-extensions-deep/prevent-extensions-deep.js";
export type { PreventExtensionsDeepParamsType } from "./prevent-extensions-deep/prevent-extensions-deep.type.js";
export { removeEmptyValues } from "./remove-empty-values/remove-empty-values.js";
export type { RemoveEmptyValuesParamsType } from "./remove-empty-values/remove-empty-values.type.js";
export { renameKeys } from "./rename-keys/rename-keys.js";
export type {
    RenameKeysParamsType,
    RenameMappingType,
} from "./rename-keys/rename-keys.type.js";
export { revertObjectPatch } from "./revert-object-patch/revert-object-patch.js";
export type { RevertObjectPatchParamsType } from "./revert-object-patch/revert-object-patch.type.js";
export { sanitizeObject } from "./sanitize-object/sanitize-object.js";
export type { SanitizeObjectParamsType } from "./sanitize-object/sanitize-object.type.js";
export { sealDeep } from "./seal-deep/seal-deep.js";
export type { SealDeepParamsType } from "./seal-deep/seal-deep.type.js";
export { setPath } from "./set-path/set-path.js";
export type { SetPathParamsType } from "./set-path/set-path.type.js";
export { sortKeys } from "./sort-keys/sort-keys.js";
export type {
    KeyCompareType,
    SortKeysParamsType,
    SortOrderType,
} from "./sort-keys/sort-keys.type.js";
export { splitObject } from "./split-object/split-object.js";
export type {
    SplitObjectParamsType,
    SplitObjectResultType,
} from "./split-object/split-object.type.js";
export { stringifyJSON } from "./stringify-json/stringify-json.js";
export type {
    StringifyCircularType,
    StringifyJSONParamsType,
} from "./stringify-json/stringify-json.type.js";
export { toMap } from "./to-map/to-map.js";
export { transformObject } from "./transform-object/transform-object.js";
export type { TransformObjectParamsType } from "./transform-object/transform-object.type.js";
export { unflattenObject } from "./unflatten-object/unflatten-object.js";
export type {
    UnflattenArraysType,
    UnflattenObjectParamsType,
} from "./unflatten-object/unflatten-object.type.js";
export { unsetPath } from "./unset-path/unset-path.js";
export type { UnsetPathParamsType } from "./unset-path/unset-path.type.js";
export { updatePath } from "./update-path/update-path.js";
export type { UpdatePathParamsType } from "./update-path/update-path.type.js";
export { walkObject } from "./walk-object/walk-object.js";
export type {
    WalkObjectParamsType,
    WalkObjectVisitType,
    WalkObjectVisitorType,
} from "./walk-object/walk-object.type.js";
export { zipObject } from "./zip-object/zip-object.js";
export type { ZipObjectParamsType } from "./zip-object/zip-object.type.js";
export type {
    MergeDeepType,
    ObjectEntriesType,
    ObjectKeysType,
    ObjectValuesType,
    OmitDeepType,
    PartialDeepType,
    PathValueType,
    PathsType,
    PickDeepType,
    ReadonlyDeepType,
    RequiredDeepType,
    WritableDeepType,
} from "./types/deep.type.js";
export type {
    JSONArrayType,
    JSONObjectType,
    JSONValueType,
} from "./types/json-value.type.js";
export type {
    ArrayMergeType,
    CircularPolicyType,
    EmptyValueType,
    KeyCaseType,
    ObjectConfigType,
    PrototypeKeysType,
    PrototypePolicyType,
} from "./types/object-config.type.js";
export type { ObjectDiffType } from "./types/object-diff.type.js";
export type {
    ObjectPathType,
    PathSegmentType,
    PathStyleType,
} from "./types/path.type.js";
export type { PlainObjectType } from "./types/plain-object.type.js";
