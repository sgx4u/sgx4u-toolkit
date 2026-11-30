# `isNullPrototypeObject`

Reports whether `value` is an object whose prototype is `null`.

## Import

```ts
import { isNullPrototypeObject } from "@sgx4u/object";
```

## Signature

```ts
function isNullPrototypeObject(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** `Object.create(null)` returns `true`. Ordinary objects, arrays, and primitives return `false`. The function does not throw.

## Examples

```ts
isNullPrototypeObject(Object.create(null));
// true
```

## Edge cases

An array: Not a plain object. `isObjectLike` returns `true`.
A cycle: `isJSONValue` returns `false`. `hasCircularReference` returns `true`. `isDeepFrozen` visits the cycle once.

## Related

- [`isJSONObject`](../is-json-object/is-json-object.md) Use it when the plain object is also JSON data.
- [`isPlainObject`](../is-plain-object/is-plain-object.md) Use it when the value is a plain object or a null-prototype object.
- [`isObjectLike`](../is-object-like/is-object-like.md) Use it when any non-null object counts, including arrays and class instances.
