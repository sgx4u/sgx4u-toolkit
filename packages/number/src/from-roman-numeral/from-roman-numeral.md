# `fromRomanNumeral`

Parses a case-insensitive Roman numeral. Standard subtractive forms are accepted. Empty text and invalid sequences such as `IIX` return `undefined`. The extended parenthetical form is accepted for `4000` and above.

## Import

```ts
import { fromRomanNumeral } from "@sgx4u/number";
```

## Signature

```ts
function fromRomanNumeral(value: string): number | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read.

## Examples

```ts
fromRomanNumeral("IV");
// 4
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`toRomanNumeral`](../to-roman-numeral/to-roman-numeral.md) Converts an integer to a Roman numeral.
