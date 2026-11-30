# `countSentences`

Counts sentences with the same split as `splitSentences`.

## Import

```ts
import { countSentences } from "@sgx4u/string";
```

## Signature

```ts
function countSentences(value: string): number | undefined;
function countSentences(options: CountSentencesOptionsType): number | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text to split into sentences.

### `locale`

- **Type:** `LocaleArgumentType`
- **Required:** no
- **Default:** The runtime locale, read on each call.
- **Meaning:** Locale passed to `Intl.Segmenter`.

## Examples

```ts
countSentences("Hello. World.");
// 2
```

## Edge cases

An empty string returns 0. A `locale` of the wrong type throws `TypeError`. An empty `locale` throws `RangeError`.

## Related

- [`countWords`](../count-words/count-words.md) Counts words.
- [`countLines`](../count-lines/count-lines.md) Counts lines.
- [`countBytes`](../count-bytes/count-bytes.md) Counts UTF-8 bytes.
- [`getStringLength`](../get-string-length/get-string-length.md) Counts a chosen unit.
- [`splitWords`](../split-words/split-words.md) Returns the words.
- [`splitLines`](../split-lines/split-lines.md) Returns the lines.
- [`splitSentences`](../split-sentences/split-sentences.md) Returns the sentences.
