# `getDamerauLevenshteinDistance`

Returns the Damerau-Levenshtein distance between two strings.

## Import

```ts
import { getDamerauLevenshteinDistance } from "@sgx4u/string";
```

## Signature

```ts
function getDamerauLevenshteinDistance(
    options: GetDamerauLevenshteinDistanceOptionsType,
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
- **Meaning:** The unit each edit counts.

## Examples

```ts
getDamerauLevenshteinDistance({ first: "kitten", second: "sitting" });
// 3
```

## Edge cases

A non-string returns `undefined`.

## Related

- [`getLevenshteinDistance`](../get-levenshtein-distance/get-levenshtein-distance.md) Counts insertions, deletions, and substitutions.
- [`getHammingDistance`](../get-hamming-distance/get-hamming-distance.md) Counts substitutions when the lengths match.
- [`getSimilarity`](../get-similarity/get-similarity.md) Returns a score from 0 to 1 for a chosen algorithm.
- [`getJaroWinklerSimilarity`](../get-jaro-winkler-similarity/get-jaro-winkler-similarity.md) Scores short strings such as names.
- [`getDiceCoefficient`](../get-dice-coefficient/get-dice-coefficient.md) Scores shared character pairs.

