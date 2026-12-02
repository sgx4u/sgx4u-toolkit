---
"@sgx4u/object": minor
---

Summary: First release of @sgx4u/object, an immutable object API for paths, merge, clone, equality, and safe JSON.

Added: `getPath` reads a value at a path and returns the default when the path is missing. `setPath`, `mergeDeep`, `cloneDeep`, and `parseJSON` return a new value and leave the input unchanged. `__proto__`, `prototype`, and `constructor` are skipped on write unless `prototypeKeys` is `"keep"` or `"throw"`.

Added: `createObject` returns the root functions with `config` bound in. A field on a later call replaces the config. Separate instances do not share state.

Added: `createJSONPatch` builds an RFC 6902 patch from two values. `@sgx4u/object/json-patch` also applies that patch and an RFC 7396 merge patch. `createObjectJSONPatch` binds the same config shape.

Added: `canonicalizeJSON` writes RFC 8785 canonical JSON. `hashObject` returns a lowercase hex digest. `fnv1a64` is synchronous and is not a cryptographic hash. `sha256` returns a promise. `createObjectHash` validates the shared config.

Added: `CloneVisitType`, `EqualVisitType`, `MatchVisitType`, and `MergeVisitType` name the value passed to a `cloneDeepWith` customizer, an `isEqualWith` comparator, an `isMatchWith` comparator, and a `mergeDeep` customizer. `InvertMapType`, `InvertGroupsType`, `InvertByIterateeType`, and `ZippedObjectType` name the `invert` result, the `invertBy` iteratee, and the `zipObject` result.

Changed: `applyJSONPatch`, `applyJSONMergePatch`, `createJSONPatch`, `createJSONMergePatch`, `parseJSON`, and `stringifyJSON` spell `JSON` in the arguments name used by a `TypeError`. The message for a non-object argument now says `applyJSONPatchArguments` (and the same pattern for the other functions).

Fixed: `isEqualWith` runs `comparator` on `Map` and `Set` entries.

Fixed: `defaultsDeep` returns a new object when a plain object cycles, instead of overflowing the stack.

Fixed: `clone` returns a new `Map`, `Set`, or `Error`. `mergeDeep` of only a `Map` or `Set` returns that copy. `defaultsDeep` keeps a `Map` or `Set` instead of turning it into a plain object.

Fixed: `applyObjectPatch` points a cycle at the patched object, and an unchanged array hole stays a hole.

Fixed: `isEqual` and `isShallowEqual` compare the wrapped value of a boxed boolean, number, string, or bigint. `isShallowEqual` also compares `DataView` bytes, `URL` hrefs, and `URLSearchParams` text.

Fixed: `setPath` creates a missing object with a null prototype when its parent has one.

Fixed: `hasPath`, `hasKey`, `hasOwnKey`, `getPath`, `setPath`, `pick`, `omit`, `findKey`, `walkObject`, and the other arguments-object functions no longer throw a raw `TypeError: Cannot read properties of undefined` when the arguments value is missing or is not an object. Predicates return `false`. Writers and readers that already returned `undefined` for invalid input still do. Functions that require a callback throw a `TypeError` that names the arguments object. `diffObjects` reads a missing `first` and `second`.

Changed: `maskValues` now writes a received plain object as `an object` instead of `[object Object]`. Other thrown errors that name a received value use the same labels: a function is `a function` or `a function named parse`, an array is `an array of length 3`, and other objects use their constructor name, such as `a Date` or `an Error`.

Changed: `findKey` now throws `findKey: expected "findKeyArguments" to be a plain object, but received a function named parse.` Other thrown errors in the package use the same shape, including config paths such as `config.pathStyle`. Policy errors, such as a cycle when `circular` is `"throw"`, stay in the same sentence family.
