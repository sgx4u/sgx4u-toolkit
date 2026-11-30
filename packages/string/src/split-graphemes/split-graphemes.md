# `splitGraphemes`

Splits `value` into grapheme clusters.

## Import

```ts
import { splitGraphemes } from "@sgx4u/string";
```

## Signature

```ts
function splitGraphemes(value: unknown): string[] | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
splitGraphemes("a😀");
// ["a","😀"]
```

## Edge cases

An empty string returns an empty array. A non-string returns `undefined`.

## Related

- [`splitCodePoints`](../split-code-points/split-code-points.md) Splits into Unicode code points.

