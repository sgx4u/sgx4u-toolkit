# `fromWords`

Parses cardinal or ordinal words from this locale. Text that is not a number in words returns `undefined`.

## Import

```ts
import { fromWords } from "@sgx4u/number/words/en";
```

## Signature

```ts
function fromWords(
    fromWordsArguments: FromWordsArgumentsType,
): number | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Cardinal or ordinal words from this locale.

## Examples

```ts
fromWords({ value: "zero" });
// 0
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`toWords`](../to-words/to-words.md) Spells a number in international English, thousand through decillion (below 10^36).
- [`toOrdinalWords`](../to-ordinal-words/to-ordinal-words.md) Spells an integer as an ordinal.
- [`toCurrencyWords`](../to-currency-words/to-currency-words.md) Spells a currency amount.
