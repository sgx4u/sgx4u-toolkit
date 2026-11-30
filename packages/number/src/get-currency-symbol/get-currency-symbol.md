# `getCurrencySymbol`

Returns the currency symbol, narrow symbol, code, or name.

## Import

```ts
import { getCurrencySymbol } from "@sgx4u/number";
```

## Signature

```ts
function getCurrencySymbol(
    getCurrencySymbolArguments: GetCurrencySymbolArgumentsType,
): string | undefined;
```

## Parameters

### `currency`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** ISO 4217 currency code whose symbol, code, or name is returned.

### `locale`

- **Type:** `string | readonly string[]`
- **Required:** no
- **Default:** The runtime locale, read on each call.
- **Meaning:** Locale or locale list passed to `Intl`.

### `currencyDisplay`

- **Type:** `CurrencyDisplayType`
- **Required:** no
- **Default:** `"symbol"`
- **Meaning:** How the currency unit is shown.

## Examples

```ts
getCurrencySymbol({ currency: "USD", locale: "en-US" });
// "$"
```

## Edge cases

A call throws a `RangeError` when `currency` or `locale` is invalid. Input the function cannot use returns `undefined`.

## Related

- [`formatCurrency`](../format-currency/format-currency.md) Formats a finite amount as currency.
- [`parseCurrency`](../parse-currency/parse-currency.md) Strips a locale currency symbol or code, then parses the remaining locale number.
