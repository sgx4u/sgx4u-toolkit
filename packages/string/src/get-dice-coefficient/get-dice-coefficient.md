# `getDiceCoefficient`

Returns the Sørensen–Dice coefficient of two strings, from 0 to 1.

## Import

```ts
import { getDiceCoefficient } from "@sgx4u/string";
```

## Signature

```ts
function getDiceCoefficient(
    options: GetDiceCoefficientOptionsType,
): number | undefined;
```

## Parameters

### `first`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The first string.

### `second`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The second string.

### `unit`

- **Type:** `StringUnitType`
- **Required:** no
- **Default:** `"grapheme"`
- **Meaning:** The unit each bigram is built from.

## Examples

```ts
getDiceCoefficient({ first: "kitten", second: "sitting" });
// 0.36363636363636365
```

## Edge cases

A non-string returns `undefined`. Throws `RangeError` when `unit` is not a known unit. Throws `TypeError` when `unit` is present and is not a string.

## Related

- [`getLevenshteinDistance`](../get-levenshtein-distance/get-levenshtein-distance.md) Counts insertions, deletions, and substitutions.
- [`getDamerauLevenshteinDistance`](../get-damerau-levenshtein-distance/get-damerau-levenshtein-distance.md) Also counts a transposition of two adjacent units.
- [`getHammingDistance`](../get-hamming-distance/get-hamming-distance.md) Counts substitutions when the lengths match.
- [`getSimilarity`](../get-similarity/get-similarity.md) Returns a score from 0 to 1 for a chosen algorithm.
- [`getJaroWinklerSimilarity`](../get-jaro-winkler-similarity/get-jaro-winkler-similarity.md) Scores short strings such as names.
