# `getLongestCommonPrefix`

Returns the longest shared grapheme prefix of `values`.

## Import

```ts
import { getLongestCommonPrefix } from "@sgx4u/string";
```

## Signature

```ts
function getLongestCommonPrefix(values: readonly string[]): string | undefined;
```

## Parameters

### `values`

- **Type:** `readonly string[]`
- **Required:** yes
- **Default:**
- **Meaning:** Strings to compare. An empty list, or a non-string element, returns `undefined`. No shared prefix returns `""`.

## Examples

```ts
getLongestCommonPrefix(["flower", "flow"]);
// "flow"
```

## Edge cases

A non-string element returns `undefined`.

## Related

- [`getLongestCommonSuffix`](../get-longest-common-suffix/get-longest-common-suffix.md) Returns the shared end.
- [`getLongestCommonSubstring`](../get-longest-common-substring/get-longest-common-substring.md) Returns the longest shared slice.
- [`getLongestCommonSubsequence`](../get-longest-common-subsequence/get-longest-common-subsequence.md) Returns the longest shared sequence, gaps allowed.

