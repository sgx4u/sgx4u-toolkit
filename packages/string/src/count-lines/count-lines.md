# `countLines`

Counts lines with the same split as `splitLines`.

## Import

```ts
import { countLines } from "@sgx4u/string";
```

## Signature

```ts
function countLines(value: string): number | undefined;
function countLines(options: SplitLinesOptionsType): number | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to count. A bare string is also accepted.

### `omitEmpty`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** Drop lines whose length is 0. A line of spaces is kept.

## Examples

```ts
countLines("a\nb");
// 2
```

## Edge cases

`omitEmpty` drops empty lines before counting. A non-boolean `omitEmpty` throws `TypeError`.

## Related

- [`countWords`](../count-words/count-words.md) Counts words.
- [`countSentences`](../count-sentences/count-sentences.md) Counts sentences.
- [`countBytes`](../count-bytes/count-bytes.md) Counts UTF-8 bytes.
- [`getStringLength`](../get-string-length/get-string-length.md) Counts a chosen unit.
- [`splitWords`](../split-words/split-words.md) Returns the words.
- [`splitLines`](../split-lines/split-lines.md) Returns the lines.
- [`splitSentences`](../split-sentences/split-sentences.md) Returns the sentences.
