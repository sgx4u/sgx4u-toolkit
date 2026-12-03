# `getHammingDistance`

Returns the Hamming distance between two strings of equal length.

## Import

```ts
import { getHammingDistance } from "@sgx4u/string";
```

## Signature

```ts
function getHammingDistance(
    options: GetHammingDistanceOptionsType,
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
- **Meaning:** The unit each position counts.

## Examples

```ts
getHammingDistance({ first: "kitten", second: "sitting" });
// undefined
```

## Edge cases

A non-string returns `undefined`. Throws `RangeError` when `unit` is not a known unit. Throws `TypeError` when `unit` is present and is not a string.

## Related

- [`getLevenshteinDistance`](../get-levenshtein-distance/get-levenshtein-distance.md) Counts insertions, deletions, and substitutions.
- [`getDamerauLevenshteinDistance`](../get-damerau-levenshtein-distance/get-damerau-levenshtein-distance.md) Also counts a transposition of two adjacent units.
- [`getSimilarity`](../get-similarity/get-similarity.md) Returns a score from 0 to 1 for a chosen algorithm.
- [`getJaroWinklerSimilarity`](../get-jaro-winkler-similarity/get-jaro-winkler-similarity.md) Scores short strings such as names.
- [`getDiceCoefficient`](../get-dice-coefficient/get-dice-coefficient.md) Scores shared character pairs.
