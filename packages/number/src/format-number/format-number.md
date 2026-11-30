# `formatNumber`

Formats a finite number with `Intl.NumberFormat`. A non-finite value returns `undefined` and is not printed as `NaN` or infinity.

## Import

```ts
import { formatNumber } from "@sgx4u/number";
```

## Signature

```ts
function formatNumber(
    formatNumberArguments: FormatNumberArgumentsType,
): string | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The finite number to format. A non-finite value returns `undefined`.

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
formatNumber({ value: 1234.5, locale: "en-US" });
// "1,234.5"
```

## Edge cases

A call throws a `RangeError` when `locale`, `numberingSystem`, or `roundingMode` is invalid.

## Related

- [`formatCurrency`](../format-currency/format-currency.md) Formats a finite amount as currency.
- [`parseLocaleNumber`](../parse-locale-number/parse-locale-number.md) Parses a locale-formatted number, including grouping separators such as Indian `12,34,567.89` and German `1.234,56`.
