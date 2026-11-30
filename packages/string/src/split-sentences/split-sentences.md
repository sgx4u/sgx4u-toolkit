# `splitSentences`

Splits `value` into sentences with `Intl.Segmenter` and trims each one.

## Import

```ts
import { splitSentences } from "@sgx4u/string";
```

## Signature

```ts
function splitSentences(value: string): string[] | undefined;
function splitSentences(
    options: SplitSentencesOptionsType,
): string[] | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to split. A bare string is also accepted.

### `locale`

- **Type:** `LocaleArgumentType`
- **Required:** no
- **Default:** the runtime locale
- **Meaning:** Locale passed to `Intl.Segmenter`.

## Examples

```ts
splitSentences("Hello. World.");
// ["Hello.","World."]
```

## Edge cases

An empty string returns `[]`. A `locale` of the wrong type throws `TypeError`. An empty `locale` throws `RangeError`.

## Related

- [`countWords`](../count-words/count-words.md) Counts words.
- [`countLines`](../count-lines/count-lines.md) Counts lines.
- [`countSentences`](../count-sentences/count-sentences.md) Counts sentences.
- [`countBytes`](../count-bytes/count-bytes.md) Counts UTF-8 bytes.
- [`getStringLength`](../get-string-length/get-string-length.md) Counts a chosen unit.
- [`splitWords`](../split-words/split-words.md) Returns the words.
- [`splitLines`](../split-lines/split-lines.md) Returns the lines.
