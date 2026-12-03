# `getLevenshteinDistance`

Returns the Levenshtein distance between two strings.

## Import

```ts
import { getLevenshteinDistance } from "@sgx4u/string";
```

## Signature

```ts
function getLevenshteinDistance(
    options: GetLevenshteinDistanceOptionsType,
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
- **Meaning:** The unit each insertion, deletion, or substitution counts.

## Examples

```ts
getLevenshteinDistance({ first: "kitten", second: "sitting" });
// 3
```

## Edge cases

A non-string returns `undefined`. Throws `RangeError` when `unit` is not a known unit. Throws `TypeError` when `unit` is present and is not a string.

## Related

- [`getDamerauLevenshteinDistance`](../get-damerau-levenshtein-distance/get-damerau-levenshtein-distance.md) Also counts a transposition of two adjacent units.
- [`getHammingDistance`](../get-hamming-distance/get-hamming-distance.md) Counts substitutions when the lengths match.
- [`getSimilarity`](../get-similarity/get-similarity.md) Returns a score from 0 to 1 for a chosen algorithm.
- [`getJaroWinklerSimilarity`](../get-jaro-winkler-similarity/get-jaro-winkler-similarity.md) Scores short strings such as names.
- [`getDiceCoefficient`](../get-dice-coefficient/get-dice-coefficient.md) Scores shared character pairs.
