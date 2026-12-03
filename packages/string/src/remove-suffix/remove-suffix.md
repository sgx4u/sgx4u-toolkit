# `removeSuffix`

Removes `suffix` from the end of `value` when it is present.

## Import

```ts
import { removeSuffix } from "@sgx4u/string";
```

## Signature

```ts
function removeSuffix(options: RemoveSuffixOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to edit. A non-string returns `undefined`.

### `suffix`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Removed once when `value` ends with it.

## Examples

```ts
removeSuffix({ value: "hello", suffix: "x" });
// "hello"
```

## Edge cases

A non-string returns `undefined`. Throws `TypeError` when `suffix` is not a string.

## Related

- [`ensurePrefix`](../ensure-prefix/ensure-prefix.md) Adds a prefix once.
- [`ensureSuffix`](../ensure-suffix/ensure-suffix.md) Adds a suffix once.
- [`removePrefix`](../remove-prefix/remove-prefix.md) Removes a prefix once.
