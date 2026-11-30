# `countBytes`

Returns the UTF-8 byte length of `value`.

## Import

```ts
import { countBytes } from "@sgx4u/string";
```

## Signature

```ts
function countBytes(value: unknown): number | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
countBytes("é");
// 2
```

## Edge cases

A non-string returns `undefined`. An empty string returns 0.

## Related

- [`countWords`](../count-words/count-words.md) Counts words.
- [`countLines`](../count-lines/count-lines.md) Counts lines.
- [`countSentences`](../count-sentences/count-sentences.md) Counts sentences.
- [`getStringLength`](../get-string-length/get-string-length.md) Counts a chosen unit.
- [`splitWords`](../split-words/split-words.md) Returns the words.
- [`splitLines`](../split-lines/split-lines.md) Returns the lines.
- [`splitSentences`](../split-sentences/split-sentences.md) Returns the sentences.

