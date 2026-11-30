# `toWords`

Spells a number in Indian English, thousand through shankh (below 10^19). Integers and values with at most two decimal places are supported. A fractional value is read as `point` plus each digit.

## Import

```ts
import { toWords } from "@sgx4u/number/words/en-IN";
```

## Signature

```ts
function toWords(toWordsArguments: ToWordsArgumentsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `number | bigint`
- **Required:** yes
- **Default:**
- **Meaning:** The integer, or a value with at most two decimal places, to spell.

### `kind`

- **Type:** `"cardinal" | "ordinal"`
- **Required:** no
- **Default:** `"cardinal"`
- **Meaning:** Whether to spell a cardinal or an ordinal.

## Examples

```ts
toWords({ value: 100000 });
// "one lakh"
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`toOrdinalWords`](../to-ordinal-words/to-ordinal-words.md) Spells an integer as an ordinal.
- [`toCurrencyWords`](../to-currency-words/to-currency-words.md) Spells a currency amount.
- [`fromWords`](../from-words/from-words.md) Parses cardinal or ordinal words from this locale.
