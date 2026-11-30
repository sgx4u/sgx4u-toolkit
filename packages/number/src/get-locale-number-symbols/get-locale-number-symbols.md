# `getLocaleNumberSymbols`

Returns the decimal, group, sign, percent, infinity, NaN, and exponent characters for a locale.

## Import

```ts
import { getLocaleNumberSymbols } from "@sgx4u/number";
```

## Signature

```ts
function getLocaleNumberSymbols(
    getLocaleNumberSymbolsArguments: GetLocaleNumberSymbolsArgumentsType,
): LocaleNumberSymbolsType;
```

## Parameters

### `locale`

- **Type:** `string | readonly string[]`
- **Required:** no
- **Default:** The runtime locale, read on each call.
- **Meaning:** Locale whose number symbols are read.

## Examples

```ts
getLocaleNumberSymbols({ locale: "de-DE" }).decimal;
// ","
```

## Edge cases

A call throws a `RangeError` when `locale` is invalid.

## Related

- [`parseLocaleNumber`](../parse-locale-number/parse-locale-number.md) Parses a locale-formatted number, including grouping separators such as Indian `12,34,567.89` and German `1.234,56`.
- [`formatNumber`](../format-number/format-number.md) Formats a finite number with `Intl.NumberFormat`.
