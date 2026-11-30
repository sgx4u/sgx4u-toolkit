# `getNumberFormatParts`

Returns the `Intl.NumberFormatPart` list for a finite number.

## Import

```ts
import { getNumberFormatParts } from "@sgx4u/number";
```

## Signature

```ts
function getNumberFormatParts(
    getNumberFormatPartsArguments: GetNumberFormatPartsArgumentsType,
): Intl.NumberFormatPart[] | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The finite number whose format parts are returned.

### `locale`

- **Type:** `string | readonly string[]`
- **Required:** no
- **Default:** The runtime locale, read on each call.
- **Meaning:** Locale or locale list passed to `Intl`.

### `minimumFractionDigits`

- **Type:** `number`
- **Required:** no
- **Default:** The `Intl` default for the locale.
- **Meaning:** Minimum number of digits after the decimal point.

### `maximumFractionDigits`

- **Type:** `number`
- **Required:** no
- **Default:** The `Intl` default for the locale.
- **Meaning:** Maximum number of digits after the decimal point.

### `minimumSignificantDigits`

- **Type:** `number`
- **Required:** no
- **Default:** The `Intl` default for the locale.
- **Meaning:** Minimum number of significant digits.

### `maximumSignificantDigits`

- **Type:** `number`
- **Required:** no
- **Default:** The `Intl` default for the locale.
- **Meaning:** Maximum number of significant digits.

### `useGrouping`

- **Type:** `UseGroupingType`
- **Required:** no
- **Default:** `"auto"`
- **Meaning:** When grouping separators are shown.

### `numberingSystem`

- **Type:** `string`
- **Required:** no
- **Default:** The locale default.
- **Meaning:** Numbering system passed to `Intl`, such as `"latn"` or `"arab"`.

### `roundingMode`

- **Type:** `RoundingModeType`
- **Required:** no
- **Default:** `"halfExpand"`
- **Meaning:** How halfway cases round.

### `signDisplay`

- **Type:** `SignDisplayType`
- **Required:** no
- **Default:** `"auto"`
- **Meaning:** Which signs to show.

### `trailingZeroDisplay`

- **Type:** `TrailingZeroDisplayType`
- **Required:** no
- **Default:** `"auto"`
- **Meaning:** Whether trailing zeros stay on integers.

### `notation`

- **Type:** `NumberNotationType`
- **Required:** no
- **Default:** `"standard"`
- **Meaning:** Notation for large and small numbers.

### `compactDisplay`

- **Type:** `CompactDisplayType`
- **Required:** no
- **Default:** `"short"`
- **Meaning:** Compact suffix length.

## Examples

```ts
getNumberFormatParts({ value: Number.NaN });
// undefined
```

## Edge cases

A call throws a `RangeError` when `locale`, `numberingSystem`, or `roundingMode` is invalid. Input the function cannot use returns `undefined`.

## Related

- [`formatNumber`](../format-number/format-number.md) Formats a finite number with `Intl.NumberFormat`.
- [`getLocaleNumberSymbols`](../get-locale-number-symbols/get-locale-number-symbols.md) Returns the decimal, group, sign, percent, infinity, NaN, and exponent characters for a locale.
