# `isWeakSet`

Reports whether `value` is a `WeakSet`.

## Import

```ts
import { isWeakSet } from "@sgx4u/object";
```

## Signature

```ts
function isWeakSet(value: unknown): value is WeakSet<object>;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The check uses the `[object WeakSet]` tag, so a `WeakSet` from another realm returns `true`. The function does not throw.

## Examples

```ts
isWeakSet(new WeakSet());
// true
```

## Edge cases

An array: Not a plain object. `isObjectLike` returns `true`.
A cycle: `isJSONValue` returns `false`. `hasCircularReference` returns `true`. `isDeepFrozen` visits the cycle once.

## Related

- [`toMap`](../to-map/to-map.md) Use it when you want a `Map` built from a plain object.
- [`fromMap`](../from-map/from-map.md) Use it when you want a plain object built from a `Map`.
- [`isMap`](../is-map/is-map.md) Use it when the value is a `Map`.
