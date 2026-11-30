# `getLongestCommonSubstring`

Returns the longest contiguous shared substring.

## Import

```ts
import { getLongestCommonSubstring } from "@sgx4u/string";
```

## Signature

```ts
function getLongestCommonSubstring(
    options: GetLongestCommonSubstringOptionsType,
): string | undefined;
```

## Parameters

### `first`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** First string. Ties keep the earliest match here. A non-string returns `undefined`.

### `second`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Second string. A non-string returns `undefined`.

## Examples

```ts
getLongestCommonSubstring({ first: "abcd", second: "bc" });
// "bc"
```

## Edge cases

No shared substring returns an empty string. A non-string returns `undefined`. Ties keep the first occurrence in `first`.

## Related

- [`getLongestCommonPrefix`](../get-longest-common-prefix/get-longest-common-prefix.md) Returns the shared start.
- [`getLongestCommonSuffix`](../get-longest-common-suffix/get-longest-common-suffix.md) Returns the shared end.
- [`getLongestCommonSubsequence`](../get-longest-common-subsequence/get-longest-common-subsequence.md) Returns the longest shared sequence, gaps allowed.

