# `ensureSuffix`

Returns `value` with `suffix` applied once.

## Import

```ts
import { ensureSuffix } from "@sgx4u/string";
```

## Signature

```ts
function ensureSuffix(options: EnsureSuffixOptionsType): string | undefined;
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
- **Meaning:** Text added when `value` does not already end with it.

## Examples

```ts
ensureSuffix({ value: "hello", suffix: "x" });
// "hellox"
```

## Edge cases

A non-string returns `undefined`. Throws `TypeError` when `suffix` is not a string.

## Related

- [`ensurePrefix`](../ensure-prefix/ensure-prefix.md) Adds a prefix once.
- [`removePrefix`](../remove-prefix/remove-prefix.md) Removes a prefix once.
- [`removeSuffix`](../remove-suffix/remove-suffix.md) Removes a suffix once.
