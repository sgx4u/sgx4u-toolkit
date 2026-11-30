# `getJaroWinklerSimilarity`

Returns the Jaro-Winkler similarity of two strings, from 0 to 1.

## Import

```ts
import { getJaroWinklerSimilarity } from "@sgx4u/string";
```

## Signature

```ts
function getJaroWinklerSimilarity(
    options: GetJaroWinklerSimilarityOptionsType,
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

## Examples

```ts
getJaroWinklerSimilarity({ first: "martha", second: "marhta" });
// 0.9611111111111111
```

## Edge cases

Two empty strings score 1.

## Related

- [`getLevenshteinDistance`](../get-levenshtein-distance/get-levenshtein-distance.md) Counts insertions, deletions, and substitutions.
- [`getDamerauLevenshteinDistance`](../get-damerau-levenshtein-distance/get-damerau-levenshtein-distance.md) Also counts a transposition of two adjacent units.
- [`getHammingDistance`](../get-hamming-distance/get-hamming-distance.md) Counts substitutions when the lengths match.
- [`getSimilarity`](../get-similarity/get-similarity.md) Returns a score from 0 to 1 for a chosen algorithm.
- [`getDiceCoefficient`](../get-dice-coefficient/get-dice-coefficient.md) Scores shared character pairs.

