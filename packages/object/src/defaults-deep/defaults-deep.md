# `defaultsDeep`

Fills missing and `undefined` values at every level.

## Import

```ts
import { defaultsDeep } from "@sgx4u/object";
```

## Signature

```ts
function defaultsDeep(
    defaultsDeepArguments: DefaultsDeepArgumentsType,
): object | undefined;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** Source of truth. A value that is not object-like makes `defaultsDeep` return `undefined`.

### `defaults`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** One object, or a list of objects, applied from left to right. A value that is neither object-like nor an array makes `defaultsDeep` return `undefined`.

### `arrayMerge`

- **Type:** `ArrayMergeType`
- **Required:** no
- **Default:** `"replace"`
- **Meaning:** How arrays combine when both sides are arrays. `"replace"` keeps the array already present on `object`.

### `prototypeKeys`

- **Type:** `PrototypeKeysType`
- **Required:** no
- **Default:** `"skip"`
- **Meaning:** How `__proto__`, `prototype`, and `constructor` are written.

## Examples

```ts
defaultsDeep({
    object: { a: { b: 1 } },
    defaults: { a: { c: 2 }, d: 3 },
});
// { a: { b: 1, c: 2 }, d: 3 }
```

## Edge cases

`object` wins, including a present `null`, `0`, or `""`. Later defaults fill the remaining gaps. An array `defaults` is a list of sources. The inputs are not mutated. Dangerous keys are skipped unless `prototypeKeys` says otherwise.

Present `null`, `0`, or `""`: Kept, including inside nested objects.
A plain object that points at itself: A new object that points at the result. The call does not overflow.
`arrayMerge: "replace"` on an array that exists: That array reference is kept. Its elements are not replaced.
JSON `__proto__` payload: Skipped. `({}).polluted` stays falsy.
`object` is not object-like: `undefined`.
`defaults` is a primitive: `undefined`.

Throws `RangeError` when `arrayMerge` or `prototypeKeys` is unknown, or when `prototypeKeys` is `"throw"` and a dangerous key is written.

## Related

- [`assign`](../assign/assign.md) Use it when a shallow merge is enough.
- [`mergeDeep`](../merge-deep/merge-deep.md) Use it when nested objects should merge.
- [`defaults`](../defaults/defaults.md) Use it when only missing and `undefined` keys should be filled.
