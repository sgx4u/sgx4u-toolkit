# `parseLocaleNumber`

Parses a locale-formatted number, including grouping separators such as Indian `12,34,567.89` and German `1.234,56`.

## Import

```ts
import { parseLocaleNumber } from "@sgx4u/number";
```

## Signature

```ts
function parseLocaleNumber(
    parseLocaleNumberArguments: ParseLocaleNumberArgumentsType,
): number | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Locale-formatted number text, including grouping separators.

### `locale`

- **Type:** `string | readonly string[]`
- **Required:** no
- **Default:** The runtime locale, read on each call.
- **Meaning:** Locale or locale list passed to `Intl`.

## Examples

```ts
parseLocaleNumber({ value: "12,34,567.89", locale: "en-IN" });
// 1234567.89
```

## Edge cases

A call throws a `RangeError` when `locale` is not a valid locale. Input the function cannot use returns `undefined`.

## Related

- [`parseNumber`](../parse-number/parse-number.md) Parses a finite number or a plain decimal string.
- [`parsePercent`](../parse-percent/parse-percent.md) Parses a percentage into a ratio.
- [`parseCurrency`](../parse-currency/parse-currency.md) Strips a locale currency symbol or code, then parses the remaining locale number.
