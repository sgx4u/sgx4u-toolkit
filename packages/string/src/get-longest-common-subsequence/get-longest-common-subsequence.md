# `getLongestCommonSubsequence`

Returns the longest common subsequence of two strings.

## Import

```ts
import { getLongestCommonSubsequence } from "@sgx4u/string";
```

## Signature

```ts
function getLongestCommonSubsequence(
    options: GetLongestCommonSubsequenceOptionsType,
): string | undefined;
```

## Parameters

### `first`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The first string.

### `second`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The second string.

### `unit`

- **Type:** `StringUnitType`
- **Required:** no
- **Default:** `"grapheme"`
- **Meaning:** The unit the subsequence is built from.

## Examples

```ts
getLongestCommonSubsequence({ first: "abc", second: "ac" });
// "ac"
```

## Edge cases

A non-string returns `undefined`. Throws `RangeError` when `unit` is not a known unit. Throws `TypeError` when `unit` is present and is not a string.

## Related

- [`getLongestCommonPrefix`](../get-longest-common-prefix/get-longest-common-prefix.md) Returns the shared start.
- [`getLongestCommonSuffix`](../get-longest-common-suffix/get-longest-common-suffix.md) Returns the shared end.
- [`getLongestCommonSubstring`](../get-longest-common-substring/get-longest-common-substring.md) Returns the longest shared slice.
