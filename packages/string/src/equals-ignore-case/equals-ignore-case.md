# `equalsIgnoreCase`

Reports whether two strings are equal ignoring case.

## Import

```ts
import { equalsIgnoreCase } from "@sgx4u/string";
```

## Signature

```ts
function equalsIgnoreCase(options: EqualsIgnoreCaseOptionsType): boolean;
```

## Parameters

### `first`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Left-hand string. A non-string returns `false`.

### `second`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Right-hand string. A non-string returns `false`.

### `locale`

- **Type:** `LocaleArgumentType`
- **Required:** no
- **Default:** the runtime locale
- **Meaning:** Locale for a collator with sensitivity `"accent"`. Case is ignored. Accents still matter.

## Examples

```ts
equalsIgnoreCase({ first: "A", second: "a" });
// true
```

## Edge cases

`é` and `e` are not equal. Case is ignored and accents still matter, because the collator sensitivity is `"accent"`. `Café` equals `café`. `café` does not equal `cafe`. A non-string returns `false`. Accents still matter, because the collator sensitivity is `accent`. Throws `TypeError` when `locale` is not a string or a list of strings. Throws `RangeError` when `locale` is empty.

## Related

- [`compareStrings`](../compare-strings/compare-strings.md) Compares with `Intl.Collator`.
- [`compareNatural`](../compare-natural/compare-natural.md) Compares with numeric collation.
- [`equalsString`](../equals-string/equals-string.md) Reports equality under `Intl.Collator`.
- [`equalsNormalized`](../equals-normalized/equals-normalized.md) Reports equality after Unicode normalization.
