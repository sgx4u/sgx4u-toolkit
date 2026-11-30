# `truncateToBytes`

Shortens `value` so its UTF-8 encoding is at most `maximumBytes`.

## Import

```ts
import { truncateToBytes } from "@sgx4u/string";
```

## Signature

```ts
function truncateToBytes(
    options: TruncateToBytesOptionsType,
): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to shorten. A non-string returns `undefined`.

### `maximumBytes`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The maximum UTF-8 size of the result.

### `omission`

- **Type:** `string`
- **Required:** no
- **Default:** `"\u2026"`
- **Meaning:** Text that marks the cut, measured in UTF-8 bytes.

## Examples

```ts
truncateToBytes({ value: "hello", maximumBytes: 4 });
// "h…"
```

## Edge cases

A negative or non-integer `maximumBytes` throws `RangeError`. An option with the wrong type throws `TypeError`. A code point is never split. A grapheme is kept whole when it fits in the remaining bytes. When it does not, code points from that grapheme are kept while they fit. The omission is counted in UTF-8 bytes. If the omission is longer than `maximumBytes`, a prefix of the omission that fits is returned.

## Related

- [`truncate`](../truncate/truncate.md) Shortens by a unit count.
- [`truncateToDisplayWidth`](../truncate-to-display-width/truncate-to-display-width.md) Shortens by display columns.
- [`getExcerpt`](../get-excerpt/get-excerpt.md) Shortens to an excerpt around the start of the text.
