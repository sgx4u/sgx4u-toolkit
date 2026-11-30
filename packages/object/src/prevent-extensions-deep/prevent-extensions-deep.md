# `preventExtensionsDeep`

Prevents extensions on `value` and every nested object.

## Import

```ts
import { preventExtensionsDeep } from "@sgx4u/object";
```

## Signature

```ts
function preventExtensionsDeep(value: unknown): unknown;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** Pass a value, or `{ value, circular }` when `circular` is an own key. `{ value: something }` alone is data. Map and set contents are included. Cycles are visited once. The same reference is returned. Primitives and functions are returned as-is. Existing properties stay configurable. The only mutation is `Object.preventExtensions`.

## Examples

```ts
const value = { id: 1 };
preventExtensionsDeep(value);
// Object.isExtensible(value) === false
```

## Edge cases

A plain object: Not extensible, and not sealed.
Nested objects and set values: Not extensible.
A cycle with `circular: "throw"`: `RangeError`. The value stays extensible.
`{ value, circular: "preserve" }`: The inner value is locked. The options object stays extensible.
`null` or a number: Returned as-is.

Throws `RangeError` when `circular` is unknown, or when `circular` is `"throw"` and a cycle is found.

## Related

- [`isFrozenObject`](../is-frozen-object/is-frozen-object.md) Use it when only the value itself must be frozen.
- [`isDeepFrozen`](../is-deep-frozen/is-deep-frozen.md) Use it when nested objects must be frozen too.
- [`freezeDeep`](../freeze-deep/freeze-deep.md) Use it when you want to freeze the graph.
