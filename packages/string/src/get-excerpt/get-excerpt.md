# `getExcerpt`

Shortens `value` at the end and appends an omission.

## Import

```ts
import { getExcerpt } from "@sgx4u/string";
```

## Signature

```ts
function getExcerpt(value: string): string | undefined;
function getExcerpt(options: GetExcerptOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `maximumLength`

- **Type:** `number`
- **Required:** no
- **Default:** 140
- **Meaning:** Maximum graphemes in the result, including the omission.

### `breakOnWord`

- **Type:** `boolean`
- **Required:** no
- **Default:** true
- **Meaning:** When `true`, the cut retreats to the previous word when it would land inside a word.

### `omission`

- **Type:** `string`
- **Required:** no
- **Default:** `"\u2026"`
- **Meaning:** Text appended when the value is shortened.

## Examples

```ts
getExcerpt({ value: "hello world", maximumLength: 8 });
// "hello…"
```

## Edge cases

The default omission is the ellipsis. Throws `TypeError` when an option has the wrong type. Throws `RangeError` when `maximumLength` is not an integer of at least 1.

## Related

- [`truncate`](../truncate/truncate.md) Shortens by a unit count.
- [`truncateToBytes`](../truncate-to-bytes/truncate-to-bytes.md) Shortens by UTF-8 bytes.
- [`truncateToDisplayWidth`](../truncate-to-display-width/truncate-to-display-width.md) Shortens by display columns.
