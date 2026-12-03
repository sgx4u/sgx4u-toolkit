# `getSimilarity`

Returns a similarity score from 0 to 1.

## Import

```ts
import { getSimilarity } from "@sgx4u/string";
```

## Signature

```ts
function getSimilarity(options: GetSimilarityOptionsType): number | undefined;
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

### `algorithm`

- **Type:** `SimilarityAlgorithmType`
- **Required:** no
- **Default:** `"jaro-winkler"`
- **Meaning:** Which score to return. `"normalized-levenshtein"` is `1 - distance / max(length, length)`. Two empty strings score 1 for every algorithm.

## Examples

```ts
getSimilarity({ first: "abc", second: "abc" });
// 1
```

## Edge cases

An unknown algorithm throws `RangeError`. Throws `TypeError` when `algorithm` is present and is not a string.

## Related

- [`getLevenshteinDistance`](../get-levenshtein-distance/get-levenshtein-distance.md) Counts insertions, deletions, and substitutions.
- [`getDamerauLevenshteinDistance`](../get-damerau-levenshtein-distance/get-damerau-levenshtein-distance.md) Also counts a transposition of two adjacent units.
- [`getHammingDistance`](../get-hamming-distance/get-hamming-distance.md) Counts substitutions when the lengths match.
- [`getJaroWinklerSimilarity`](../get-jaro-winkler-similarity/get-jaro-winkler-similarity.md) Scores short strings such as names.
- [`getDiceCoefficient`](../get-dice-coefficient/get-dice-coefficient.md) Scores shared character pairs.
