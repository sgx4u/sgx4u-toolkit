# `indexOfMatch`

Returns the unit index of the first `search`, or -1 when it is missing.

## Import

```ts
import { indexOfMatch } from "@sgx4u/string";
```

## Signature

```ts
function indexOfMatch(options: IndexOfMatchOptionsType): number | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to search. A non-string returns `undefined`, not `-1`.

### `search`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to find. An empty search matches at `fromIndex`.

### `fromIndex`

- **Type:** `number`
- **Required:** no
- **Default:** 0
- **Meaning:** Start index in `unit`. A negative index is clamped to 0.

### `unit`

- **Type:** `StringUnitType`
- **Required:** no
- **Default:** `"grapheme"`
- **Meaning:** `"grapheme"`, `"codePoint"`, or `"codeUnit"`.

### `ignoreCase`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** Ignore case and keep accents.

### `locale`

- **Type:** `LocaleArgumentType`
- **Required:** no
- **Default:** the runtime locale
- **Meaning:** Locale for the collator and grapheme boundaries.

## Examples

```ts
indexOfMatch({ value: "hello", search: "ll" });
// 2
```

## Edge cases

A non-string is `undefined` so a bad input is not confused with not found. An option with the wrong type throws `TypeError`. A non-integer `fromIndex`, an unknown `unit`, or an empty `locale` throws `RangeError`.

## Related

- [`includes`](../includes/includes.md) Reports whether one search appears.
- [`includesAll`](../includes-all/includes-all.md) Reports whether every search appears.
- [`includesAny`](../includes-any/includes-any.md) Reports whether any search appears.
- [`lastIndexOfMatch`](../last-index-of-match/last-index-of-match.md) Returns the last unit index.
- [`countOccurrences`](../count-occurrences/count-occurrences.md) Counts non-overlapping matches.
