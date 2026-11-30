# `countOccurrences`

Counts how many times `search` occurs in `value`.

## Import

```ts
import { countOccurrences } from "@sgx4u/string";
```

## Signature

```ts
function countOccurrences(
    options: CountOccurrencesOptionsType,
): number | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to scan. A non-string returns `undefined`.

### `search`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to count. An empty search returns `0`.

### `overlap`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** When true, the next search starts one character after the match.

### `ignoreCase`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** Compare with locale lowercasing.

### `locale`

- **Type:** `LocaleArgumentType`
- **Required:** no
- **Default:** the runtime locale
- **Meaning:** Locale used when `ignoreCase` is true.

## Examples

```ts
countOccurrences({ value: "aaa", search: "aa", overlap: true });
// 2
```

## Edge cases

An empty `search` returns `0`. It is not treated as a match between every character. A non-string returns `undefined`. An option with the wrong type throws `TypeError`. An empty `locale` throws `RangeError`.

## Related

- [`includes`](../includes/includes.md) Reports whether one search appears.
- [`includesAll`](../includes-all/includes-all.md) Reports whether every search appears.
- [`includesAny`](../includes-any/includes-any.md) Reports whether any search appears.
- [`indexOfMatch`](../index-of-match/index-of-match.md) Returns the first unit index.
- [`lastIndexOfMatch`](../last-index-of-match/last-index-of-match.md) Returns the last unit index.
