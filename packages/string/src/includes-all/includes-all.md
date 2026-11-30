# `includesAll`

Reports whether `value` contains every string in `searches`.

## Import

```ts
import { includesAll } from "@sgx4u/string";
```

## Signature

```ts
function includesAll(options: IncludesAllOptionsType): boolean;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to test. A non-string returns `false`.

### `searches`

- **Type:** `readonly string[]`
- **Required:** yes
- **Default:**
- **Meaning:** Strings that must all occur. An empty list returns `true`. A non-string entry throws `TypeError`.

### `ignoreCase`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** Passed through to each search.

### `locale`

- **Type:** `LocaleArgumentType`
- **Required:** no
- **Default:** the runtime locale
- **Meaning:** Locale used when `ignoreCase` is true.

## Examples

```ts
includesAll({ value: "hello", searches: ["he", "lo"] });
// true
```

## Edge cases

A non-string search throws `TypeError`. An empty `locale` throws `RangeError`.

## Related

- [`includes`](../includes/includes.md) Reports whether one search appears.
- [`includesAny`](../includes-any/includes-any.md) Reports whether any search appears.
- [`indexOfMatch`](../index-of-match/index-of-match.md) Returns the first unit index.
- [`lastIndexOfMatch`](../last-index-of-match/last-index-of-match.md) Returns the last unit index.
- [`countOccurrences`](../count-occurrences/count-occurrences.md) Counts non-overlapping matches.
