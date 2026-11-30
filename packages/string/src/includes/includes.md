# `includes`

Reports whether `value` contains `search`.

## Import

```ts
import { includes } from "@sgx4u/string";
```

## Signature

```ts
function includes(options: IncludesOptionsType): boolean;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to test. A non-string returns `false`.

### `search`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Literal substring to find.

### `ignoreCase`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** Compare with locale lowercasing.

### `locale`

- **Type:** `LocaleArgumentType | undefined`
- **Required:** no
- **Default:** the runtime locale
- **Meaning:** Locale used when `ignoreCase` is true.

## Examples

```ts
includes({ value: "hello", search: "ell" });
// true
```

## Edge cases

A non-string returns `false`. An option with the wrong type throws `TypeError`. An empty `locale` throws `RangeError`.

## Related

- [`includesAll`](../includes-all/includes-all.md) Reports whether every search appears.
- [`includesAny`](../includes-any/includes-any.md) Reports whether any search appears.
- [`indexOfMatch`](../index-of-match/index-of-match.md) Returns the first unit index.
- [`lastIndexOfMatch`](../last-index-of-match/last-index-of-match.md) Returns the last unit index.
- [`countOccurrences`](../count-occurrences/count-occurrences.md) Counts non-overlapping matches.
