# `isObjectLike`

Reports whether `value` is a non-null object.

## Import

```ts
import { isObjectLike } from "@sgx4u/object";
```

## Signature

```ts
function isObjectLike(value: unknown): value is object;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** `typeof value === "object" && value !== null`. Arrays and dates are object-like. Functions are not. The function does not throw.

## Examples

```ts
isObjectLike([]);
// true
```

## Edge cases

An array: Not a plain object. `isObjectLike` returns `true`.
A cycle: `isJSONValue` returns `false`. `hasCircularReference` returns `true`. `isDeepFrozen` visits the cycle once.

## Related

- [`isEmptyObject`](../is-empty-object/is-empty-object.md) Use it when the plain object also has no own enumerable string keys.
- [`isNullPrototypeObject`](../is-null-prototype-object/is-null-prototype-object.md) Use it when only the prototype is null.
- [`isJSONObject`](../is-json-object/is-json-object.md) Use it when the plain object is also JSON data.
