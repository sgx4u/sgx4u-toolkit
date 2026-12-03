# `truncate`

Shortens `value` to `maximumLength` units and adds an omission.

## Import

```ts
import { truncate } from "@sgx4u/string";
```

## Signature

```ts
function truncate(options: TruncateOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to shorten. A non-string returns `undefined`.

### `maximumLength`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The maximum length of the result, in `unit`.

### `omission`

- **Type:** `string`
- **Required:** no
- **Default:** `"\u2026"`
- **Meaning:** Text that replaces the removed part.

### `location`

- **Type:** `TruncationLocationType`
- **Required:** no
- **Default:** `"end"`
- **Meaning:** Which side of the text is kept.

### `unit`

- **Type:** `StringUnitType`
- **Required:** no
- **Default:** `"grapheme"`
- **Meaning:** The unit of `maximumLength`.

### `separator`

- **Type:** `string | RegExp`
- **Required:** no
- **Default:**
- **Meaning:** When `location` is `"end"`, trim the kept text back to the last match.

## Examples

```ts
truncate({ value: "hello world", maximumLength: 8 });
// "hello w…"
```

## Edge cases

If the omission is longer than `maximumLength`, a unit-sliced omission is returned, or `""` when nothing fits. A negative `maximumLength`, an unknown `location`, or an unknown `unit` throws `RangeError`. `separator` is used only when `location` is `"end"`. The cut never falls inside a grapheme when `unit` is `"grapheme"`. Throws `TypeError` when `separator` is neither a string nor a `RegExp`.

## Related

- [`truncateToBytes`](../truncate-to-bytes/truncate-to-bytes.md) Shortens by UTF-8 bytes.
- [`truncateToDisplayWidth`](../truncate-to-display-width/truncate-to-display-width.md) Shortens by display columns.
- [`getExcerpt`](../get-excerpt/get-excerpt.md) Shortens to an excerpt around the start of the text.
