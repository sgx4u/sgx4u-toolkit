# `ensurePrefix`

Returns `value` with `prefix` applied once.

## Import

```ts
import { ensurePrefix } from "@sgx4u/string";
```

## Signature

```ts
function ensurePrefix(options: EnsurePrefixOptionsType): string | undefined;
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
- **Meaning:** Text added when `value` does not already start with it.

## Examples

```ts
ensurePrefix({ value: "hello", prefix: "x" });
// "xhello"
```

## Edge cases

A non-string returns `undefined`. Throws `TypeError` when `prefix` is not a string.

## Related

- [`ensureSuffix`](../ensure-suffix/ensure-suffix.md) Adds a suffix once.
- [`removePrefix`](../remove-prefix/remove-prefix.md) Removes a prefix once.
- [`removeSuffix`](../remove-suffix/remove-suffix.md) Removes a suffix once.
