/**
 * Public entry for `@sgx4u/object`.
 *
 * JSON Patch and canonical hashing stay on `@sgx4u/object/json-patch` and
 * `@sgx4u/object/hash`. This module does not import them.
 */
export { applyObjectPatch } from "./apply-object-patch/apply-object-patch.js";
export type { ApplyObjectPatchArgumentsType } from "./apply-object-patch/apply-object-patch.type.js";
export { applyPathUpdates } from "./apply-path-updates/apply-path-updates.js";
export type {
    ApplyPathUpdatesArgumentsType,
    PathUpdateType,
} from "./apply-path-updates/apply-path-updates.type.js";
export { assign } from "./assign/assign.js";
export type { AssignArgumentsType } from "./assign/assign.type.js";
export { clone } from "./clone/clone.js";
export { cloneDeep } from "./clone-deep/clone-deep.js";
export type { CloneDeepArgumentsType } from "./clone-deep/clone-deep.type.js";
export {
    cloneContinue,
    cloneDeepWith,
} from "./clone-deep-with/clone-deep-with.js";
export type {
    CloneDeepWithArgumentsType,
    CloneVisitType,
} from "./clone-deep-with/clone-deep-with.type.js";
export { convertKeys } from "./convert-keys/convert-keys.js";
export type { ConvertKeysArgumentsType } from "./convert-keys/convert-keys.type.js";
export { createEmptyObject } from "./create-empty-object/create-empty-object.js";
export type { CreateEmptyObjectArgumentsType } from "./create-empty-object/create-empty-object.type.js";
export { createObject } from "./create-object/create-object.js";
export type { ObjectInstanceType } from "./create-object/create-object.type.js";
export { defaults } from "./defaults/defaults.js";
export type { DefaultsArgumentsType } from "./defaults/defaults.type.js";
export { defaultsDeep } from "./defaults-deep/defaults-deep.js";
export type { DefaultsDeepArgumentsType } from "./defaults-deep/defaults-deep.type.js";
export { diffObjects } from "./diff-objects/diff-objects.js";
export type { DiffObjectsArgumentsType } from "./diff-objects/diff-objects.type.js";
export { evolve } from "./evolve/evolve.js";
export type {
    EvolveArgumentsType,
    EvolveRuleType,
} from "./evolve/evolve.type.js";
export { findKey } from "./find-key/find-key.js";
export type { FindKeyArgumentsType } from "./find-key/find-key.type.js";
export { findLastKey } from "./find-last-key/find-last-key.js";
export type { FindLastKeyArgumentsType } from "./find-last-key/find-last-key.type.js";
export { findPath } from "./find-path/find-path.js";
export type { FindPathArgumentsType } from "./find-path/find-path.type.js";
export { findValue } from "./find-value/find-value.js";
export type { FindValueArgumentsType } from "./find-value/find-value.type.js";
export { flattenObject } from "./flatten-object/flatten-object.js";
export type {
    FlattenArraysType,
    FlattenObjectArgumentsType,
} from "./flatten-object/flatten-object.type.js";
export { formatObjectPath } from "./format-object-path/format-object-path.js";
export type { FormatObjectPathArgumentsType } from "./format-object-path/format-object-path.type.js";
export { freezeDeep } from "./freeze-deep/freeze-deep.js";
export type { FreezeDeepArgumentsType } from "./freeze-deep/freeze-deep.type.js";
export { fromMap } from "./from-map/from-map.js";
export { fromObjectEntries } from "./from-object-entries/from-object-entries.js";
export { getObjectEntries } from "./get-object-entries/get-object-entries.js";
export { getObjectKeys } from "./get-object-keys/get-object-keys.js";
export type { ObjectKeyListArgumentsType } from "./get-object-keys/get-object-keys.type.js";
export { getObjectSize } from "./get-object-size/get-object-size.js";
export type { GetObjectSizeArgumentsType } from "./get-object-size/get-object-size.type.js";
export { getObjectValues } from "./get-object-values/get-object-values.js";
export { getPath } from "./get-path/get-path.js";
export type {
    GetPathArgumentsType,
    GetPathResultType,
} from "./get-path/get-path.type.js";
export { getPaths } from "./get-paths/get-paths.js";
export type { GetPathsArgumentsType } from "./get-paths/get-paths.type.js";
export { hasCircularReference } from "./has-circular-reference/has-circular-reference.js";
export { hasKey } from "./has-key/has-key.js";
export type { HasKeyArgumentsType } from "./has-key/has-key.type.js";
export { hasOwnKey } from "./has-own-key/has-own-key.js";
export type { HasOwnKeyArgumentsType } from "./has-own-key/has-own-key.type.js";
export { hasPath } from "./has-path/has-path.js";
export type { HasPathArgumentsType } from "./has-path/has-path.type.js";
export { invert } from "./invert/invert.js";
export type {
    DuplicateValuesType,
    InvertArgumentsType,
    InvertGroupsType,
    InvertMapType,
    InvertResultType,
} from "./invert/invert.type.js";
export { invertBy } from "./invert-by/invert-by.js";
export type {
    InvertByArgumentsType,
    InvertByIterateeType,
} from "./invert-by/invert-by.type.js";
export { isDeepFrozen } from "./is-deep-frozen/is-deep-frozen.js";
export { isEmptyObject } from "./is-empty-object/is-empty-object.js";
export { isEqual } from "./is-equal/is-equal.js";
export type { IsEqualArgumentsType } from "./is-equal/is-equal.type.js";
export { isEqualWith } from "./is-equal-with/is-equal-with.js";
export type {
    EqualVisitType,
    IsEqualWithArgumentsType,
} from "./is-equal-with/is-equal-with.type.js";
export { isFrozenObject } from "./is-frozen-object/is-frozen-object.js";
export { isJSONArray } from "./is-json-array/is-json-array.js";
export { isJSONObject } from "./is-json-object/is-json-object.js";
export { isJSONValue } from "./is-json-value/is-json-value.js";
export { isMap } from "./is-map/is-map.js";
export { isMatch } from "./is-match/is-match.js";
export type { IsMatchArgumentsType } from "./is-match/is-match.type.js";
export { isMatchWith } from "./is-match-with/is-match-with.js";
export type {
    IsMatchWithArgumentsType,
    MatchVisitType,
} from "./is-match-with/is-match-with.type.js";
export { isNullPrototypeObject } from "./is-null-prototype-object/is-null-prototype-object.js";
export { isObjectLike } from "./is-object-like/is-object-like.js";
export { isPlainObject } from "./is-plain-object/is-plain-object.js";
export { isSet } from "./is-set/is-set.js";
export { isShallowEqual } from "./is-shallow-equal/is-shallow-equal.js";
export type { IsShallowEqualArgumentsType } from "./is-shallow-equal/is-shallow-equal.type.js";
export { isValidJSON } from "./is-valid-json/is-valid-json.js";
export { isWeakMap } from "./is-weak-map/is-weak-map.js";
export { isWeakSet } from "./is-weak-set/is-weak-set.js";
export { listCircularPaths } from "./list-circular-paths/list-circular-paths.js";
export type { ListCircularPathsArgumentsType } from "./list-circular-paths/list-circular-paths.type.js";
export { mapEntries, mapSkip } from "./map-entries/map-entries.js";
export type {
    EntryMapperType,
    MapEntriesArgumentsType,
    MapSkipType,
} from "./map-entries/map-entries.type.js";
export { mapKeys } from "./map-keys/map-keys.js";
export type {
    KeyMapperType,
    MapKeysArgumentsType,
} from "./map-keys/map-keys.type.js";
export { mapValues } from "./map-values/map-values.js";
export type {
    MapValuesArgumentsType,
    ValueMapperType,
} from "./map-values/map-values.type.js";
export { maskValues } from "./mask-values/mask-values.js";
export type { MaskValuesArgumentsType } from "./mask-values/mask-values.type.js";
export { mergeDeep } from "./merge-deep/merge-deep.js";
export type {
    MergeDeepArgumentsType,
    MergeVisitType,
} from "./merge-deep/merge-deep.type.js";
export { omit } from "./omit/omit.js";
export type { OmitArgumentsType } from "./omit/omit.type.js";
export { omitBy } from "./omit-by/omit-by.js";
export type { OmitByArgumentsType } from "./omit-by/omit-by.type.js";
export { omitPaths } from "./omit-paths/omit-paths.js";
export type { OmitPathsArgumentsType } from "./omit-paths/omit-paths.type.js";
export { parseJSON } from "./parse-json/parse-json.js";
export type {
    JSONReviverType,
    ParseJSONArgumentsType,
} from "./parse-json/parse-json.type.js";
export { parseObjectPath } from "./parse-object-path/parse-object-path.js";
export type { ParseObjectPathArgumentsType } from "./parse-object-path/parse-object-path.type.js";
export { pick } from "./pick/pick.js";
export type { PickArgumentsType } from "./pick/pick.type.js";
export { pickBy } from "./pick-by/pick-by.js";
export type { PickByArgumentsType } from "./pick-by/pick-by.type.js";
export { pickPaths } from "./pick-paths/pick-paths.js";
export type { PickPathsArgumentsType } from "./pick-paths/pick-paths.type.js";
export { preventExtensionsDeep } from "./prevent-extensions-deep/prevent-extensions-deep.js";
export type { PreventExtensionsDeepArgumentsType } from "./prevent-extensions-deep/prevent-extensions-deep.type.js";
export { removeEmptyValues } from "./remove-empty-values/remove-empty-values.js";
export type { RemoveEmptyValuesArgumentsType } from "./remove-empty-values/remove-empty-values.type.js";
export { renameKeys } from "./rename-keys/rename-keys.js";
export type {
    RenameKeysArgumentsType,
    RenameMappingType,
} from "./rename-keys/rename-keys.type.js";
export { revertObjectPatch } from "./revert-object-patch/revert-object-patch.js";
export type { RevertObjectPatchArgumentsType } from "./revert-object-patch/revert-object-patch.type.js";
export { sanitizeObject } from "./sanitize-object/sanitize-object.js";
export type { SanitizeObjectArgumentsType } from "./sanitize-object/sanitize-object.type.js";
export { sealDeep } from "./seal-deep/seal-deep.js";
export type { SealDeepArgumentsType } from "./seal-deep/seal-deep.type.js";
export { setPath } from "./set-path/set-path.js";
export type { SetPathArgumentsType } from "./set-path/set-path.type.js";
export { sortKeys } from "./sort-keys/sort-keys.js";
export type {
    KeyCompareType,
    SortKeysArgumentsType,
    SortOrderType,
} from "./sort-keys/sort-keys.type.js";
export { splitObject } from "./split-object/split-object.js";
export type {
    SplitObjectArgumentsType,
    SplitObjectResultType,
} from "./split-object/split-object.type.js";
export { stringifyJSON } from "./stringify-json/stringify-json.js";
export type {
    StringifyCircularType,
    StringifyJSONArgumentsType,
} from "./stringify-json/stringify-json.type.js";
export { toMap } from "./to-map/to-map.js";
export { transformObject } from "./transform-object/transform-object.js";
export type { TransformObjectArgumentsType } from "./transform-object/transform-object.type.js";
export { unflattenObject } from "./unflatten-object/unflatten-object.js";
export type {
    UnflattenArraysType,
    UnflattenObjectArgumentsType,
} from "./unflatten-object/unflatten-object.type.js";
export { unsetPath } from "./unset-path/unset-path.js";
export type { UnsetPathArgumentsType } from "./unset-path/unset-path.type.js";
export { updatePath } from "./update-path/update-path.js";
export type { UpdatePathArgumentsType } from "./update-path/update-path.type.js";
export { walkObject } from "./walk-object/walk-object.js";
export type {
    WalkObjectArgumentsType,
    WalkObjectVisitType,
    WalkObjectVisitorType,
} from "./walk-object/walk-object.type.js";
export { zipObject } from "./zip-object/zip-object.js";
export type {
    ZipObjectArgumentsType,
    ZippedObjectType,
} from "./zip-object/zip-object.type.js";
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
