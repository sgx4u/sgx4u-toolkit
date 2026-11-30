# `includesAny`

Reports whether `value` contains any string in `searches`.

## Import

```ts
import { includesAny } from "@sgx4u/string";
```

## Signature

```ts
function includesAny(options: IncludesAnyOptionsType): boolean;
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
- **Meaning:** Strings to try. An empty list returns `false`. A non-string entry throws `TypeError`.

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
includesAny({ value: "hello", searches: ["x", "ell"] });
// true
```

## Edge cases

An empty search list returns `false`. A non-string search throws `TypeError`. An empty `locale` throws `RangeError`.

## Related

- [`includes`](../includes/includes.md) Reports whether one search appears.
- [`includesAll`](../includes-all/includes-all.md) Reports whether every search appears.
- [`indexOfMatch`](../index-of-match/index-of-match.md) Returns the first unit index.
- [`lastIndexOfMatch`](../last-index-of-match/last-index-of-match.md) Returns the last unit index.
- [`countOccurrences`](../count-occurrences/count-occurrences.md) Counts non-overlapping matches.
