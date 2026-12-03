# `trim`

Trims graphemes from both ends of `value`.

## Import

```ts
import { trim } from "@sgx4u/string";
```

## Signature

```ts
function trim(value: string): string | undefined;
function trim(options: TrimOptionsType): string | undefined;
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
trim("  hello  ");
// "hello"
```

## Edge cases

A non-breaking space is whitespace. A non-string returns `undefined`. Throws `TypeError` when `characters` is present and is not a string.

## Related

- [`trimStart`](../trim-start/trim-start.md) Trims the start only.
- [`trimEnd`](../trim-end/trim-end.md) Trims the end only.
