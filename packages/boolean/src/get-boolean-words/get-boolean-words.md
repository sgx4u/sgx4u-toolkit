# `getBooleanWords`

Returns a new copy of the built-in boolean vocabulary.

## Import

```ts
import { getBooleanWords } from "@sgx4u/boolean";
```

## Signature

```ts
function getBooleanWords(input?: GetBooleanWordsInputType): BooleanWordsType;
```

## Parameters

The argument may be omitted. English tokens come first. A known locale then appends its yes/no words, skipping spellings that are already present. `en` therefore returns the full English token lists, not only yes and no.

### `locale`

- **Type:** `string`
- **Required:** no
- **Default:** `"en"`
- **Meaning:** A BCP 47 tag. The language subtag selects yes/no words to append. An unknown language returns the English lists alone.

### `category`

- **Type:** `"truthy" | "falsy" | "all"`
- **Required:** no
- **Default:** `"all"`
- **Meaning:** Which side to fill. The other side is an empty array. `"truthy"` leaves `falsy` empty, and the reverse.

## Examples

```ts
getBooleanWords({ locale: "fr" }).truthy.at(-1);
// "oui"

getBooleanWords({ locale: "fr", category: "falsy" }).truthy;
// []
```

## Edge cases

`getBooleanWords()` returns the English `true` and `false` token lists. `getBooleanWords({ locale: "xx" })` returns those same English lists. The stored table is not mutated, and each call returns new arrays. `getBooleanWords` throws `TypeError` when the argument is not an object, when `locale` is not a string, or when `category` is not `"truthy"`, `"falsy"`, or `"all"`. `getBooleanWords("fr")`, `getBooleanWords(null)`, and `category: "both"` throw.

## Related

- [`listBooleanLocales`](../list-boolean-locales/list-boolean-locales.md) lists the language subtags this function can append.
- [`parseBoolean`](../parse-boolean/parse-boolean.md) matches a value against this vocabulary.
