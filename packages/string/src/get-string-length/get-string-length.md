# `getStringLength`

Counts `value` in the chosen unit.

## Import

```ts
import { getStringLength } from "@sgx4u/string";
```

## Signature

```ts
function getStringLength(
    options: GetStringLengthOptionsType,
): number | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `unit`

- **Type:** `StringUnitType`
- **Required:** no
- **Default:** `"grapheme"`
- **Meaning:** The unit to count.

### `locale`

- **Type:** `string | readonly string[]`
- **Required:** no
- **Default:** the runtime locale
- **Meaning:** Locale passed to the grapheme segmenter. Ignored for code points and code units.

## Examples

```ts
getStringLength({ value: "a😀" });
// 2
```

## Edge cases

A family emoji is one grapheme. An unknown `unit` throws `RangeError`. Throws `TypeError` when `unit` is present and is not a string.

## Related

- [`countWords`](../count-words/count-words.md) Counts words.
- [`countLines`](../count-lines/count-lines.md) Counts lines.
- [`countSentences`](../count-sentences/count-sentences.md) Counts sentences.
- [`countBytes`](../count-bytes/count-bytes.md) Counts UTF-8 bytes.
- [`splitWords`](../split-words/split-words.md) Returns the words.
- [`splitLines`](../split-lines/split-lines.md) Returns the lines.
- [`splitSentences`](../split-sentences/split-sentences.md) Returns the sentences.
