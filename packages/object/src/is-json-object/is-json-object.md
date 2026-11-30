# `isJSONObject`

Reports whether `value` is a JSON object.

## Import

```ts
import { isJSONObject } from "@sgx4u/object";
```

## Signature

```ts
function isJSONObject(value: unknown): value is JSONObjectType;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** Arrays return `false`. The value must otherwise satisfy `isJSONValue`. The function does not throw.

## Examples

```ts
isJSONObject({ id: 1 });
// true
```

## Edge cases

An array: Not a plain object. `isObjectLike` returns `true`.
A cycle: `isJSONValue` returns `false`. `hasCircularReference` returns `true`. `isDeepFrozen` visits the cycle once.

## Related

- [`isPlainObject`](../is-plain-object/is-plain-object.md) Use it when the value is a plain object or a null-prototype object.
- [`isObjectLike`](../is-object-like/is-object-like.md) Use it when any non-null object counts, including arrays and class instances.
- [`isEmptyObject`](../is-empty-object/is-empty-object.md) Use it when the plain object also has no own enumerable string keys.
