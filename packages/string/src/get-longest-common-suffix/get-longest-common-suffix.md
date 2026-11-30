# `getLongestCommonSuffix`

Returns the longest shared grapheme suffix of `values`.

## Import

```ts
import { getLongestCommonSuffix } from "@sgx4u/string";
```

## Signature

```ts
function getLongestCommonSuffix(values: readonly string[]): string | undefined;
```

## Parameters

### `values`

- **Type:** `readonly string[]`
- **Required:** yes
- **Default:**
- **Meaning:** Strings to compare. An empty list, or a non-string element, returns `undefined`. No shared suffix returns `""`.

## Examples

```ts
getLongestCommonSuffix(["testing", "running"]);
// "ing"
```

## Edge cases

No shared suffix returns an empty string.

## Related

- [`getLongestCommonPrefix`](../get-longest-common-prefix/get-longest-common-prefix.md) Returns the shared start.
- [`getLongestCommonSubstring`](../get-longest-common-substring/get-longest-common-substring.md) Returns the longest shared slice.
- [`getLongestCommonSubsequence`](../get-longest-common-subsequence/get-longest-common-subsequence.md) Returns the longest shared sequence, gaps allowed.

