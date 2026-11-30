# `isFrozenObject`

Reports whether `value` is a frozen object.

## Import

```ts
import { isFrozenObject } from "@sgx4u/object";
```

## Signature

```ts
function isFrozenObject(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** Uses `Object.isFrozen`. Primitives, `null`, and functions return `false`. The function does not throw.

## Examples

```ts
isFrozenObject(Object.freeze({ id: 1 }));
// true
```

## Edge cases

An array: Not a plain object. `isObjectLike` returns `true`.
A cycle: `isJSONValue` returns `false`. `hasCircularReference` returns `true`. `isDeepFrozen` visits the cycle once.

## Related

- [`isDeepFrozen`](../is-deep-frozen/is-deep-frozen.md) Use it when nested objects must be frozen too.
- [`freezeDeep`](../freeze-deep/freeze-deep.md) Use it when you want to freeze the graph.
- [`sealDeep`](../seal-deep/seal-deep.md) Use it when you want to seal the graph.
