# `splitCodePoints`

Splits `value` into Unicode code points.

## Import

```ts
import { splitCodePoints } from "@sgx4u/string";
```

## Signature

```ts
function splitCodePoints(value: unknown): string[] | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
splitCodePoints("😀");
// ["😀"]
```

## Edge cases

A combining sequence is more than one code point. A non-string returns `undefined`.

## Related

- [`splitGraphemes`](../split-graphemes/split-graphemes.md) Splits into grapheme clusters.

