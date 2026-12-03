# `getSubstringBeforeLast`

Returns the text before the last `separator`.

## Import

```ts
import { getSubstringBeforeLast } from "@sgx4u/string";
```

## Signature

```ts
function getSubstringBeforeLast(
    options: GetSubstringBeforeLastOptionsType,
): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to search. A non-string returns `undefined`.

### `separator`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The last match is the cut.

### `missing`

- **Type:** `"empty" | "whole"`
- **Required:** no
- **Default:** `"empty"`
- **Meaning:** `"empty"` returns `""`. `"whole"` returns `value`.

## Examples

```ts
getSubstringBeforeLast({ value: "a-b", separator: "-" });
// "a"
```

## Edge cases

`missing: "whole"` returns the original string when the separator is absent. Throws `TypeError` when `separator` is not a string. Throws `RangeError` when `missing` is not `"empty"` or `"whole"`.

## Related

- [`getSubstringAfter`](../get-substring-after/get-substring-after.md) Returns the text after the first separator.
- [`getSubstringAfterLast`](../get-substring-after-last/get-substring-after-last.md) Returns the text after the last separator.
- [`getSubstringBefore`](../get-substring-before/get-substring-before.md) Returns the text before the first separator.
- [`getSubstringBetween`](../get-substring-between/get-substring-between.md) Returns the text between two separators.
