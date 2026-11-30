# `truncateToDisplayWidth`

Shortens `value` so its display width is at most `maximumWidth`.

## Import

```ts
import { truncateToDisplayWidth } from "@sgx4u/string";
```

## Signature

```ts
function truncateToDisplayWidth(
    options: TruncateToDisplayWidthOptionsType,
): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to shorten. A non-string returns `undefined`.

### `maximumWidth`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The maximum display width of the result.

### `omission`

- **Type:** `string`
- **Required:** no
- **Default:** `"\u2026"`
- **Meaning:** Text that marks the cut. Its display width counts.

### `location`

- **Type:** `TruncationLocationType`
- **Required:** no
- **Default:** `"end"`
- **Meaning:** `"end"`, `"start"`, or `"middle"`.

## Examples

```ts
truncateToDisplayWidth({ value: "hello", maximumWidth: 4 });
// "hel…"
```

## Edge cases

A negative `maximumWidth` or an unknown `location` throws `RangeError`. An option with the wrong type throws `TypeError`. A grapheme is never split. When one grapheme is wider than `maximumWidth`, it is left out: an empty omission returns `""`, and a wider omission returns the longest prefix of the omission that fits. The result's display width does not exceed `maximumWidth` when that is possible.

## Related

- [`truncate`](../truncate/truncate.md) Shortens by a unit count.
- [`truncateToBytes`](../truncate-to-bytes/truncate-to-bytes.md) Shortens by UTF-8 bytes.
- [`getExcerpt`](../get-excerpt/get-excerpt.md) Shortens to an excerpt around the start of the text.
