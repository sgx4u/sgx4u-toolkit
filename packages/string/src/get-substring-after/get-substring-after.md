# `getSubstringAfter`

Returns the text after the first `separator`.

## Import

```ts
import { getSubstringAfter } from "@sgx4u/string";
```

## Signature

```ts
function getSubstringAfter(
    options: GetSubstringAfterOptionsType,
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
- **Meaning:** The first match is the cut.

### `missing`

- **Type:** `"empty" | "whole"`
- **Required:** no
- **Default:** `"empty"`
- **Meaning:** `"empty"` returns `""`. `"whole"` returns `value`.

## Examples

```ts
getSubstringAfter({ value: "a-b", separator: "-" });
// "b"
```

## Edge cases

`missing: "whole"` returns the original string when the separator is absent. Throws `TypeError` when `separator` is not a string. Throws `RangeError` when `missing` is not `"empty"` or `"whole"`.

## Related

- [`getSubstringAfterLast`](../get-substring-after-last/get-substring-after-last.md) Returns the text after the last separator.
- [`getSubstringBefore`](../get-substring-before/get-substring-before.md) Returns the text before the first separator.
- [`getSubstringBeforeLast`](../get-substring-before-last/get-substring-before-last.md) Returns the text before the last separator.
- [`getSubstringBetween`](../get-substring-between/get-substring-between.md) Returns the text between two separators.
