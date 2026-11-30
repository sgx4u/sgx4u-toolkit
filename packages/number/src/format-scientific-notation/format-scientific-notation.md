# `formatScientificNotation`

Formats a finite number in scientific notation.

## Import

```ts
import { formatScientificNotation } from "@sgx4u/number";
```

## Signature

```ts
function formatScientificNotation(
    formatScientificNotationArguments: FormatScientificNotationArgumentsType,
): string | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The finite number to format in scientific notation.

### `locale`

- **Type:** `string | readonly string[]`
- **Required:** no
- **Default:** The runtime locale, read on each call.
- **Meaning:** Locale or locale list passed to `Intl`.

### `maximumSignificantDigits`

- **Type:** `number`
- **Required:** no
- **Default:** The `Intl` default for the locale.
- **Meaning:** Maximum number of significant digits.

## Examples

```ts
formatScientificNotation({ value: 12345, locale: "en-US" });
// "1.235E4"
```

## Edge cases

A call throws a `RangeError` when `locale` is invalid. Input the function cannot use returns `undefined`.

## Related

- [`formatEngineeringNotation`](../format-engineering-notation/format-engineering-notation.md) Formats a finite number with an exponent that is a multiple of 3.
