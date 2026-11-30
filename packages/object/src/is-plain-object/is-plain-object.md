# `isPlainObject`

Reports whether `value` is a plain object.

## Import

```ts
import { isPlainObject } from "@sgx4u/object";
```

## Signature

```ts
function isPlainObject(value: unknown): value is PlainObjectType;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** True for an object created by `Object`, `Object.create(null)`, or the equivalent constructor in another realm. False for arrays, dates, maps, functions, class instances, and primitives. The check does not require this realm's `Object.prototype`. It does not throw.

## Examples

```ts
isPlainObject({ id: 1 });
// true
```

## Edge cases

An array: Not a plain object. `isObjectLike` returns `true`.
A cycle: `isJSONValue` returns `false`. `hasCircularReference` returns `true`. `isDeepFrozen` visits the cycle once.

## Related

- [`isObjectLike`](../is-object-like/is-object-like.md) Use it when any non-null object counts, including arrays and class instances.
- [`isEmptyObject`](../is-empty-object/is-empty-object.md) Use it when the plain object also has no own enumerable string keys.
- [`isNullPrototypeObject`](../is-null-prototype-object/is-null-prototype-object.md) Use it when only the prototype is null.
