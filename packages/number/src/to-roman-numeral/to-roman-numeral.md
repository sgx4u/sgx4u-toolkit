# `toRomanNumeral`

Converts an integer to a Roman numeral. Standard numerals cover 1 to 3999. `style: "extended"` covers 1 to 3999999 using parentheses for thousands, so 4000 is `(IV)`.

## Import

```ts
import { toRomanNumeral } from "@sgx4u/number";
```

## Signature

```ts
function toRomanNumeral(
    toRomanNumeralArguments: ToRomanNumeralArgumentsType,
): string | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The positive integer to convert.

### `style`

- **Type:** `"standard" | "extended"`
- **Required:** no
- **Default:** `"standard"`
- **Meaning:** `"standard"` covers 1 to 3999. `"extended"` covers larger values with parentheses for thousands.

## Examples

```ts
toRomanNumeral({ value: 4 });
// "IV"
```

## Edge cases

A call throws a `RangeError` when `style` is unknown. Input the function cannot use returns `undefined`.

## Related

- [`fromRomanNumeral`](../from-roman-numeral/from-roman-numeral.md) Parses a case-insensitive Roman numeral.
