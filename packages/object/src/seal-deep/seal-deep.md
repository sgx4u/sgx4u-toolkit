# `sealDeep`

Seals `value` and every nested object.

## Import

```ts
import { sealDeep } from "@sgx4u/object";
```

## Signature

```ts
function sealDeep(value: unknown): unknown;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** Pass a value, or `{ value, circular }` when `circular` is an own key. `{ value: something }` alone is data. Map and set contents are sealed. Cycles are visited once. The same reference is returned. Primitives and functions are returned as-is. Existing properties stay writable. The only mutation is the seal itself.

## Examples

```ts
const value = { id: 1 };
sealDeep(value);
// Object.isSealed(value) === true
```

## Edge cases

A plain object: Sealed, and still writable.
Nested objects, arrays, map values, set values: Sealed.
A cycle with the default policy: Sealed once.
`circular: "throw"` and a cycle: `RangeError`. The value stays unsealed.
`{ value: data }` with no `circular` key: That object is sealed as data.

Throws `RangeError` when `circular` is unknown, or when `circular` is `"throw"` and a cycle is found.

## Related

- [`preventExtensionsDeep`](../prevent-extensions-deep/prevent-extensions-deep.md) Use it when you want to stop new properties without sealing.
- [`isFrozenObject`](../is-frozen-object/is-frozen-object.md) Use it when only the value itself must be frozen.
- [`isDeepFrozen`](../is-deep-frozen/is-deep-frozen.md) Use it when nested objects must be frozen too.
