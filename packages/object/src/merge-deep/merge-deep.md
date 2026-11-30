# `mergeDeep`

Deep-merges object-like values from left to right.

## Import

```ts
import { mergeDeep } from "@sgx4u/object";
```

## Signature

```ts
function mergeDeep(
    mergeDeepArguments: MergeDeepArgumentsType,
): object | undefined;
```

## Parameters

### `objects`

- **Type:** `readonly unknown[]`
- **Required:** yes
- **Default:**
- **Meaning:** Values merged from left to right. A non-array makes `mergeDeep` return `undefined`.

### `arrayMerge`

- **Type:** `ArrayMergeType`
- **Required:** no
- **Default:** `"replace"`
- **Meaning:** How two arrays combine.

### `customizer`

- **Type:** `(details: MergeVisitType) => unknown`
- **Required:** no
- **Default:** omitted. The default merge rule is used.
- **Meaning:** Replaces the default rule when it returns anything other than `undefined`. `undefined` keeps the default merge for that key.

### `prototypeKeys`

- **Type:** `PrototypeKeysType`
- **Required:** no
- **Default:** `"skip"`
- **Meaning:** How `__proto__`, `prototype`, and `constructor` are written.

### `circular`

- **Type:** `CircularPolicyType`
- **Required:** no
- **Default:** `"preserve"`
- **Meaning:** How a cycle in a source is handled.

## Examples

```ts
mergeDeep({ objects: [{ a: 1, b: { c: 1 } }, { b: { d: 2 } }] });
// { a: 1, b: { c: 1, d: 2 } }
```

## Edge cases

Later plain objects overlay earlier ones. A non-object item is ignored. When `customizer` returns `undefined`, the merge util keeps its default rule for that key. The inputs are not mutated. Dangerous keys are skipped unless `prototypeKeys` says otherwise.

Empty `objects`, or only primitives: `{}`.
`JSON.parse('{"__proto__":{"polluted":true}}')`: The key is skipped. `({}).polluted` stays falsy and `Object.prototype` gains no `polluted` property.
`prototypeKeys: "keep"`: The dangerous key is an own data property.
`customizer` returns `undefined`: Default merge for that key.
A source cycle with `circular: "throw"`: `RangeError`.

Throws `TypeError` when `customizer` is present and is not a function. Throws `RangeError` when `arrayMerge`, `prototypeKeys`, or `circular` is unknown, or when `circular` is `"throw"` and a source cycle is found.

## Related

- [`defaults`](../defaults/defaults.md) Use it when only missing and `undefined` keys should be filled.
- [`defaultsDeep`](../defaults-deep/defaults-deep.md) Use it when that fill should walk nested objects.
- [`assign`](../assign/assign.md) Use it when a shallow merge is enough.
