# `isWeakMap`

Reports whether `value` is a `WeakMap`.

## Import

```ts
import { isWeakMap } from "@sgx4u/object";
```

## Signature

```ts
function isWeakMap(value: unknown): value is WeakMap<object, unknown>;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The check uses the `[object WeakMap]` tag, so a `WeakMap` from another realm returns `true`. The function does not throw.

## Examples

```ts
isWeakMap(new WeakMap());
// true
```

## Edge cases

An array: Not a plain object. `isObjectLike` returns `true`.
A cycle: `isJSONValue` returns `false`. `hasCircularReference` returns `true`. `isDeepFrozen` visits the cycle once.

## Related

- [`isWeakSet`](../is-weak-set/is-weak-set.md) Use it when the value is a `WeakSet`.
- [`toMap`](../to-map/to-map.md) Use it when you want a `Map` built from a plain object.
- [`fromMap`](../from-map/from-map.md) Use it when you want a plain object built from a `Map`.
