# `isMap`

Reports whether `value` is a `Map`.

## Import

```ts
import { isMap } from "@sgx4u/object";
```

## Signature

```ts
function isMap(value: unknown): value is Map<unknown, unknown>;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The check uses the `[object Map]` tag, so a `Map` from another realm returns `true`. The function does not throw.

## Examples

```ts
isMap(new Map());
// true
```

## Edge cases

An array: Not a plain object. `isObjectLike` returns `true`.
A cycle: `isJSONValue` returns `false`. `hasCircularReference` returns `true`. `isDeepFrozen` visits the cycle once.

## Related

- [`isSet`](../is-set/is-set.md) Use it when the value is a `Set`.
- [`isWeakMap`](../is-weak-map/is-weak-map.md) Use it when the value is a `WeakMap`.
- [`isWeakSet`](../is-weak-set/is-weak-set.md) Use it when the value is a `WeakSet`.
