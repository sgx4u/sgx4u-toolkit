# `trimEnd`

Trims graphemes from the end of `value`.

## Import

```ts
import { trimEnd } from "@sgx4u/string";
```

## Signature

```ts
function trimEnd(value: string): string | undefined;
function trimEnd(options: TrimOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `characters`

- **Type:** `string`
- **Required:** no
- **Default:**
- **Meaning:** Graphemes to remove. Omit to remove Unicode whitespace.

## Examples

```ts
trimEnd("  hello");
// "  hello"
```

## Edge cases

A non-string returns `undefined`. Throws `TypeError` when `characters` is present and is not a string.

## Related

- [`trim`](../trim/trim.md) Trims both ends.
- [`trimStart`](../trim-start/trim-start.md) Trims the start only.
