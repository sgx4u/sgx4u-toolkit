# `isSet`

Reports whether `value` is a `Set`.

## Import

```ts
import { isSet } from "@sgx4u/object";
```

## Signature

```ts
function isSet(value: unknown): value is Set<unknown>;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The check uses the `[object Set]` tag, so a `Set` from another realm returns `true`. The function does not throw.

## Examples

```ts
isSet(new Set());
// true
```

## Edge cases

An array: Not a plain object. `isObjectLike` returns `true`.
A cycle: `isJSONValue` returns `false`. `hasCircularReference` returns `true`. `isDeepFrozen` visits the cycle once.

## Related

- [`isWeakMap`](../is-weak-map/is-weak-map.md) Use it when the value is a `WeakMap`.
- [`isWeakSet`](../is-weak-set/is-weak-set.md) Use it when the value is a `WeakSet`.
- [`toMap`](../to-map/to-map.md) Use it when you want a `Map` built from a plain object.
