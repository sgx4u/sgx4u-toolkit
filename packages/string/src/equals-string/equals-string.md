# `equalsString`

Reports whether two strings are equal under `Intl.Collator`.

## Import

```ts
import { equalsString } from "@sgx4u/string";
```

## Signature

```ts
function equalsString(options: EqualsStringOptionsType): boolean;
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

### `sensitivity`

- **Type:** `CollatorSensitivityType`
- **Required:** no
- **Default:** `"variant"`
- **Meaning:** `"base"`, `"accent"`, `"case"`, or `"variant"`.

### `locale`

- **Type:** `LocaleArgumentType | undefined`
- **Required:** no
- **Default:** the runtime locale
- **Meaning:** Locale passed to `Intl.Collator`.

## Examples

```ts
equalsString({ first: "a", second: "a" });
// true
```

## Edge cases

A non-string returns `false`. An option with the wrong type throws `TypeError`. An unknown sensitivity or an empty `locale` throws `RangeError`. The default sensitivity is `variant`.

## Related

- [`compareStrings`](../compare-strings/compare-strings.md) Compares with `Intl.Collator`.
- [`compareNatural`](../compare-natural/compare-natural.md) Compares with numeric collation.
- [`equalsIgnoreCase`](../equals-ignore-case/equals-ignore-case.md) Reports equality after case folding.
- [`equalsNormalized`](../equals-normalized/equals-normalized.md) Reports equality after Unicode normalization.
