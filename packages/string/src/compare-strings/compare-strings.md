# `compareStrings`

Compares two strings with `Intl.Collator`.

## Import

```ts
import { compareStrings } from "@sgx4u/string";
```

## Signature

```ts
function compareStrings(
    options: CompareStringsOptionsType,
): -1 | 0 | 1 | undefined;
```

## Parameters

### `first`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Left-hand string. A non-string returns `undefined`.

### `second`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Right-hand string. A non-string returns `undefined`.

### `locale`

- **Type:** `LocaleArgumentType`
- **Required:** no
- **Default:** the runtime locale
- **Meaning:** Locale passed to `Intl.Collator`.

### `numeric`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** When true, digit runs compare by numeric value.

### `sensitivity`

- **Type:** `CollatorSensitivityType`
- **Required:** no
- **Default:** `"variant"`
- **Meaning:** `"base"`, `"accent"`, `"case"`, or `"variant"`.

## Examples

```ts
compareStrings({ first: "a", second: "b" });
// -1
```

## Edge cases

With `numeric: true` and locale `en-US`, `a2` sorts before `a10`. With `numeric: false`, `a2` sorts after `a10`. In `de-DE`, `ö` sorts before `z`. In `sv`, `ö` sorts after `z`. This is not a drop-in `Array#sort` comparator when an input may be invalid, because a non-string returns `undefined` rather than a number. An option with the wrong type throws `TypeError`. An unknown `sensitivity` or an empty `locale` throws `RangeError`.

## Related

- [`compareNatural`](../compare-natural/compare-natural.md) Compares with numeric collation.
- [`equalsString`](../equals-string/equals-string.md) Reports equality under `Intl.Collator`.
- [`equalsIgnoreCase`](../equals-ignore-case/equals-ignore-case.md) Reports equality after case folding.
- [`equalsNormalized`](../equals-normalized/equals-normalized.md) Reports equality after Unicode normalization.
