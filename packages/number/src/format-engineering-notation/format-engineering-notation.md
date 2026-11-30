# `formatEngineeringNotation`

Formats a finite number with an exponent that is a multiple of 3. `maximumSignificantDigits` defaults to 3.

## Import

```ts
import { formatEngineeringNotation } from "@sgx4u/number";
```

## Signature

```ts
function formatEngineeringNotation(
    formatEngineeringNotationArguments: FormatEngineeringNotationArgumentsType,
): string | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The finite number to format with an exponent that is a multiple of 3.

### `locale`

- **Type:** `string | readonly string[]`
- **Required:** no
- **Default:** The runtime locale, read on each call.
- **Meaning:** Locale or locale list passed to `Intl`.

### `maximumSignificantDigits`

- **Type:** `number`
- **Required:** no
- **Default:** `3`
- **Meaning:** How many significant digits to keep. The exponent stays a multiple of 3.

## Examples

```ts
formatEngineeringNotation({ value: 12345, locale: "en-US" });
// "12.3E3"
```

## Edge cases

A call throws a `RangeError` when `locale` is invalid. Input the function cannot use returns `undefined`.

## Related

- [`formatScientificNotation`](../format-scientific-notation/format-scientific-notation.md) Formats a finite number in scientific notation.
