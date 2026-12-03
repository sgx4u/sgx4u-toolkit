# `getSubstringBetween`

Returns the text between the first `start` and the next `end`.

## Import

```ts
import { getSubstringBetween } from "@sgx4u/string";
```

## Signature

```ts
function getSubstringBetween(
    options: GetSubstringBetweenOptionsType,
): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to search. A non-string returns `undefined`.

### `start`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The first occurrence opens the range.

### `end`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The first occurrence after `start` closes the range.

### `missing`

- **Type:** `"empty" | "whole"`
- **Required:** no
- **Default:** `"empty"`
- **Meaning:** Used when either marker is absent.

## Examples

```ts
getSubstringBetween({ value: "a[b]c", start: "[", end: "]" });
// "b"
```

## Edge cases

A missing marker returns `""` or the whole string. Throws `TypeError` when `start` or `end` is not a string. Throws `RangeError` when `missing` is not `"empty"` or `"whole"`.

## Related

- [`getSubstringAfter`](../get-substring-after/get-substring-after.md) Returns the text after the first separator.
- [`getSubstringAfterLast`](../get-substring-after-last/get-substring-after-last.md) Returns the text after the last separator.
- [`getSubstringBefore`](../get-substring-before/get-substring-before.md) Returns the text before the first separator.
- [`getSubstringBeforeLast`](../get-substring-before-last/get-substring-before-last.md) Returns the text before the last separator.
