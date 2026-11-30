# `isEmptyObject`

Reports whether `value` is a plain object with no own enumerable string keys.

## Import

```ts
import { isEmptyObject } from "@sgx4u/object";
```

## Signature

```ts
function isEmptyObject(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** Symbol keys and non-enumerable keys are ignored. Arrays, `null`, and primitives return `false`. The function does not throw.

## Examples

```ts
isEmptyObject({});
// true
```

## Edge cases

An array: Not a plain object. `isObjectLike` returns `true`.
A cycle: `isJSONValue` returns `false`. `hasCircularReference` returns `true`. `isDeepFrozen` visits the cycle once.

## Related

- [`isNullPrototypeObject`](../is-null-prototype-object/is-null-prototype-object.md) Use it when only the prototype is null.
- [`isJSONObject`](../is-json-object/is-json-object.md) Use it when the plain object is also JSON data.
- [`isPlainObject`](../is-plain-object/is-plain-object.md) Use it when the value is a plain object or a null-prototype object.
