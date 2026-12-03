# `trimStart`

Trims graphemes from the start of `value`.

## Import

```ts
import { trimStart } from "@sgx4u/string";
```

## Signature

```ts
function trimStart(value: string): string | undefined;
function trimStart(options: TrimOptionsType): string | undefined;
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
trimStart("  hello");
// "hello"
```

## Edge cases

A non-string returns `undefined`. Throws `TypeError` when `characters` is present and is not a string.

## Related

- [`trim`](../trim/trim.md) Trims both ends.
- [`trimEnd`](../trim-end/trim-end.md) Trims the end only.
