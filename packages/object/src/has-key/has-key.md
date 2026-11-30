# `hasKey`

Reports whether `object` has `key`.

## Import

```ts
import { hasKey } from "@sgx4u/object";
```

## Signature

```ts
function hasKey(hasKeyArguments: HasKeyArgumentsType): boolean;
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
- **Meaning:** The property name to look up.

### `inherited`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** When true, inherited properties count.

## Examples

```ts
hasKey({ object: {}, key: "toString", inherited: true });
// true
```

## Edge cases

Own properties are checked with `Object.hasOwn`. Inherited properties are checked with `in` only when `inherited` is true. `null` returns `false` instead of throwing. A missing or non-object arguments value returns `false`.

An array: Not a plain object. `isObjectLike` returns `true`.
A cycle: `isJSONValue` returns `false`. `hasCircularReference` returns `true`. `isDeepFrozen` visits the cycle once.

## Related

- [`hasPath`](../has-path/has-path.md) Use it when the question is about a nested path.
- [`getObjectKeys`](../get-object-keys/get-object-keys.md) Use it when you need the key list, not a yes or no.
- [`hasOwnKey`](../has-own-key/has-own-key.md) Use it when only an own property counts.
