# `splitLines`

Splits `value` on `\n`, `\r\n`, and `\r`.

## Import

```ts
import { splitLines } from "@sgx4u/string";
```

## Signature

```ts
function splitLines(value: string): string[] | undefined;
function splitLines(options: SplitLinesOptionsType): string[] | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to split. A bare string is also accepted. A non-string returns `undefined`.

### `omitEmpty`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** Drop lines whose length is 0. A line of spaces is kept.

## Examples

```ts
splitLines("a\nb");
// ["a","b"]
```

## Edge cases

`omitEmpty` drops empty lines. A non-string returns `undefined`. Throws `TypeError` when `omitEmpty` is not a boolean.

## Related

- [`countWords`](../count-words/count-words.md) Counts words.
- [`countLines`](../count-lines/count-lines.md) Counts lines.
- [`countSentences`](../count-sentences/count-sentences.md) Counts sentences.
- [`countBytes`](../count-bytes/count-bytes.md) Counts UTF-8 bytes.
- [`getStringLength`](../get-string-length/get-string-length.md) Counts a chosen unit.
- [`splitWords`](../split-words/split-words.md) Returns the words.
- [`splitSentences`](../split-sentences/split-sentences.md) Returns the sentences.
