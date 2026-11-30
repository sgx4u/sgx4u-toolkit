# `freezeDeep`

Freezes `value` and every nested object.

## Import

```ts
import { freezeDeep } from "@sgx4u/object";
```

## Signature

```ts
function freezeDeep(value: unknown): unknown;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** Pass a value, or `{ value, circular }` when `circular` is an own key. `{ value: something }` alone is data: the object that owns `value` is frozen. Map and set contents are frozen. Cycles are visited once. The same reference is returned. Primitives and functions are returned as-is. The only mutation is the freeze itself.

## Examples

```ts
const value = { id: 1 };
freezeDeep(value);
// Object.isFrozen(value) === true
```

## Edge cases

`null`, a number, a function: The same value, not frozen as an object.
A cycle: Frozen once.
`{ value, circular: "throw" }` and a cycle: `RangeError`. The value stays unfrozen.
`{ value: data }` with no `circular` key: `data`'s container is frozen.
`{ value, circular: "preserve" }`: `value` is frozen. The options object is not.
A `Map` or `Set`: The container and its object contents are frozen.

Throws `RangeError` when `circular` is unknown, or when `circular` is `"throw"` and a cycle is found.

## Related

- [`sealDeep`](../seal-deep/seal-deep.md) Use it when you want to seal the graph.
- [`preventExtensionsDeep`](../prevent-extensions-deep/prevent-extensions-deep.md) Use it when you want to stop new properties without sealing.
- [`isFrozenObject`](../is-frozen-object/is-frozen-object.md) Use it when only the value itself must be frozen.
