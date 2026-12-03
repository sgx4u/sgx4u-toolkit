# `removePrefix`

Removes `prefix` from the start of `value` when it is present.

## Import

```ts
import { removePrefix } from "@sgx4u/string";
```

## Signature

```ts
function removePrefix(options: RemovePrefixOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to edit. A non-string returns `undefined`.

### `prefix`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Removed once when `value` starts with it.

## Examples

```ts
removePrefix({ value: "hello", prefix: "x" });
// "hello"
```

## Edge cases

A non-string returns `undefined`. Throws `TypeError` when `prefix` is not a string.

## Related

- [`ensurePrefix`](../ensure-prefix/ensure-prefix.md) Adds a prefix once.
- [`ensureSuffix`](../ensure-suffix/ensure-suffix.md) Adds a suffix once.
- [`removeSuffix`](../remove-suffix/remove-suffix.md) Removes a suffix once.
