# `countWords`

Counts words with the same split as `splitWords`.

## Import

```ts
import { countWords } from "@sgx4u/string";
```

## Signature

```ts
function countWords(value: string): number | undefined;
function countWords(options: CountWordsOptionsType): number | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to count. A bare string is also accepted. An empty string returns `0`.

### `locale`

- **Type:** `LocaleArgumentType`
- **Required:** no
- **Default:** the runtime locale
- **Meaning:** Locale used for the same word split as `splitIntoWords`.

## Examples

```ts
countWords("foo bar");
// 2
```

## Edge cases

An empty string returns 0. Throws `TypeError` when `locale` is not a string or a list of strings. Throws `RangeError` when `locale` is empty.

## Related

- [`countLines`](../count-lines/count-lines.md) Counts lines.
- [`countSentences`](../count-sentences/count-sentences.md) Counts sentences.
- [`countBytes`](../count-bytes/count-bytes.md) Counts UTF-8 bytes.
- [`getStringLength`](../get-string-length/get-string-length.md) Counts a chosen unit.
- [`splitWords`](../split-words/split-words.md) Returns the words.
- [`splitLines`](../split-lines/split-lines.md) Returns the lines.
- [`splitSentences`](../split-sentences/split-sentences.md) Returns the sentences.
