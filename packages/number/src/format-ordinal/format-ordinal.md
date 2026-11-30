# `formatOrdinal`

Formats the integer part of a finite number as an ordinal. English uses st, nd, rd, and th. French uses er and e. German uses a trailing period. Other locales return the formatted integer.

## Import

```ts
import { formatOrdinal } from "@sgx4u/number";
```

## Signature

```ts
function formatOrdinal(
    formatOrdinalArguments: FormatOrdinalArgumentsType,
): string | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The finite number whose integer part is formatted.

### `locale`

- **Type:** `string | readonly string[]`
- **Required:** no
- **Default:** The runtime locale, read on each call.
- **Meaning:** Locale or locale list passed to `Intl`.

## Examples

```ts
formatOrdinal({ value: 1, locale: "en-US" });
// "1st"
```

## Edge cases

A call throws a `RangeError` when `locale` is invalid. Input the function cannot use returns `undefined`.

## Related

- [`formatNumber`](../format-number/format-number.md) Formats a finite number with `Intl.NumberFormat`.
