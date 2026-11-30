# `hasOwnKey`

Reports whether `object` has `key` as an own property.

## Import

```ts
import { hasOwnKey } from "@sgx4u/object";
```

## Signature

```ts
function hasOwnKey(hasOwnKeyArguments: HasOwnKeyArgumentsType): boolean;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to inspect. `null` and primitives return `false`.

### `key`

- **Type:** `PropertyKey`
- **Required:** yes
- **Default:**
- **Meaning:** The own property name to look up.

## Examples

```ts
hasOwnKey({ object: { id: 1 }, key: "id" });
// true
```

## Edge cases

Uses `Object.hasOwn`. `null`, primitives, and functions return `false` instead of throwing. A missing or non-object arguments value returns `false`.

An array: Not a plain object. `isObjectLike` returns `true`.
A cycle: `isJSONValue` returns `false`. `hasCircularReference` returns `true`. `isDeepFrozen` visits the cycle once.

## Related

- [`hasKey`](../has-key/has-key.md) Use it when an inherited property can count.
- [`hasPath`](../has-path/has-path.md) Use it when the question is about a nested path.
- [`getObjectKeys`](../get-object-keys/get-object-keys.md) Use it when you need the key list, not a yes or no.
