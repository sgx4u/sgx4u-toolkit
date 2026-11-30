# `toOrdinalWords`

Spells an integer as an ordinal. This is `toWords` with `kind: "ordinal"`.

## Import

```ts
import { toOrdinalWords } from "@sgx4u/number/words/en";
```

## Signature

```ts
function toOrdinalWords(
    toOrdinalWordsArguments: ToOrdinalWordsArgumentsType,
): string | undefined;
```

## Parameters

### `value`

- **Type:** `number | bigint`
- **Required:** yes
- **Default:**
- **Meaning:** The integer to spell as an ordinal.

## Examples

```ts
toOrdinalWords({ value: 1 });
// "first"
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`toWords`](../to-words/to-words.md) Spells a number in international English, thousand through decillion (below 10^36).
- [`toCurrencyWords`](../to-currency-words/to-currency-words.md) Spells a currency amount.
- [`fromWords`](../from-words/from-words.md) Parses cardinal or ordinal words from this locale.
