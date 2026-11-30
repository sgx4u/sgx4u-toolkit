# `toCurrencyWords`

Spells a currency amount. `USD`, `EUR`, `GBP`, and `INR` have unit names. Another three-letter code uses the code as the major unit and `minor` for the hundredth.

## Import

```ts
import { toCurrencyWords } from "@sgx4u/number/words/en-IN";
```

## Signature

```ts
function toCurrencyWords(
    toCurrencyWordsArguments: ToCurrencyWordsArgumentsType,
): string | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The currency amount to spell.

### `currency`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** ISO 4217 currency code.

### `style`

- **Type:** `"plain" | "cheque"`
- **Required:** no
- **Default:** `"plain"`
- **Meaning:** `"plain"` spells the amount in words. `"cheque"` uses the cheque line.

## Examples

```ts
toCurrencyWords({ value: 100000, currency: "INR", style: "cheque" });
// "Rupees One Lakh Only"
```

## Edge cases

A call throws a `RangeError` when `currency` is not a three-letter code and is not in the locale table. Input the function cannot use returns `undefined`.

## Related

- [`toWords`](../to-words/to-words.md) Spells a number in Indian English, thousand through shankh (below 10^19).
- [`toOrdinalWords`](../to-ordinal-words/to-ordinal-words.md) Spells an integer as an ordinal.
- [`fromWords`](../from-words/from-words.md) Parses cardinal or ordinal words from this locale.
