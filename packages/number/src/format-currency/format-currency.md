# `formatCurrency`

Formats a finite amount as currency. `currency` is required on the call or on a `createNumber` instance.

## Import

```ts
import { formatCurrency } from "@sgx4u/number";
```

## Signature

```ts
function formatCurrency(
    formatCurrencyArguments: FormatCurrencyArgumentsType,
): string | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The finite amount to format.

### `currency`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** ISO 4217 currency code.

### `currencyDisplay`

- **Type:** `CurrencyDisplayType`
- **Required:** no
- **Default:** `"symbol"`
- **Meaning:** How the currency unit is shown.

### `currencySign`

- **Type:** `CurrencySignType`
- **Required:** no
- **Default:** `"standard"`
- **Meaning:** How a negative currency amount is shown.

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
formatCurrency({ value: 12, currency: "USD", locale: "en-US" });
// "$12.00"
```

## Edge cases

A call throws a `RangeError` when `currency` is missing or `locale`, `currency`, `numberingSystem`, or `roundingMode` is invalid. Input the function cannot use returns `undefined`.

## Related

- [`formatNumber`](../format-number/format-number.md) Formats a finite number with `Intl.NumberFormat`.
- [`parseCurrency`](../parse-currency/parse-currency.md) Strips a locale currency symbol or code, then parses the remaining locale number.
- [`getCurrencySymbol`](../get-currency-symbol/get-currency-symbol.md) Returns the currency symbol, narrow symbol, code, or name.
