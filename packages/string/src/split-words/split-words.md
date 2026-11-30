# `splitWords`

Splits `value` into words for case conversion.

## Import

```ts
import { splitWords } from "@sgx4u/string";
```

## Signature

```ts
function splitWords(value: string): string[] | undefined;
function splitWords(options: SplitWordsOptionsType): string[] | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `locale`

- **Type:** `LocaleArgumentType`
- **Required:** no
- **Default:** The runtime locale, read on each call.
- **Meaning:** Locale used for grapheme boundaries.

### `mergeAmbiguousCharacters`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** Merge a letter with a neighboring digit.

## Examples

```ts
splitWords("fooBar");
// ["foo","Bar"]
```

## Edge cases

An empty string returns `[]`. A non-string returns `undefined`. An option with the wrong type throws `TypeError`. An empty `locale` throws `RangeError`.

## Related

- [`countWords`](../count-words/count-words.md) Counts words.
- [`countLines`](../count-lines/count-lines.md) Counts lines.
- [`countSentences`](../count-sentences/count-sentences.md) Counts sentences.
- [`countBytes`](../count-bytes/count-bytes.md) Counts UTF-8 bytes.
- [`getStringLength`](../get-string-length/get-string-length.md) Counts a chosen unit.
- [`splitLines`](../split-lines/split-lines.md) Returns the lines.
- [`splitSentences`](../split-sentences/split-sentences.md) Returns the sentences.
