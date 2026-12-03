# `parseCurrency`

Strips a locale currency symbol or code, then parses the remaining locale number.

## Import

```ts
import { parseCurrency } from "@sgx4u/number";
```

## Signature

```ts
function parseCurrency(
    parseCurrencyArguments: ParseCurrencyArgumentsType,
): number | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Locale currency text, including a symbol or code.

### `locale`

- **Type:** `string | readonly string[]`
- **Required:** no
- **Default:** The runtime locale, read on each call.
- **Meaning:** Locale or locale list passed to `Intl`.

### `currency`

- **Type:** `string`
- **Required:** no
- **Default:** Omitted. The symbol or code in the text is enough.
- **Meaning:** Currency to validate against. Omitted text is still parsed.

## Examples

```ts
parseCurrency({ value: "₹1,00,000", locale: "en-IN", currency: "INR" });
// 100000
```

## Edge cases

A call throws a `RangeError` when `locale` or `currency` is passed and is not valid. Input the function cannot use returns `undefined`. A minus sign before or after the amount makes it negative, as does a pair of parentheses around it. A minus sign inside parentheses returns `undefined`.

## Related

- [`parseLocaleNumber`](../parse-locale-number/parse-locale-number.md) Parses a locale-formatted number, including grouping separators such as Indian `12,34,567.89` and German `1.234,56`.
- [`formatCurrency`](../format-currency/format-currency.md) Formats a finite amount as currency.
