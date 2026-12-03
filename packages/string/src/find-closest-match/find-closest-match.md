# `findClosestMatch`

Returns the candidate closest to `value`.

## Import

```ts
import { findClosestMatch } from "@sgx4u/string";
```

## Signature

```ts
function findClosestMatch(
    options: FindClosestMatchOptionsType,
): ClosestMatchType | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text to compare with each candidate.

### `candidates`

- **Type:** `readonly string[]`
- **Required:** yes
- **Default:**
- **Meaning:** Candidates in the order they should break ties.

### `algorithm`

- **Type:** `SimilarityAlgorithmType`
- **Required:** no
- **Default:** `"jaro-winkler"`
- **Meaning:** The score used to rank candidates.

### `minimumScore`

- **Type:** `number`
- **Required:** no
- **Default:** 0
- **Meaning:** Scores strictly below this number are skipped. A score equal to `minimumScore` is still eligible. `0` keeps every finite score.

## Examples

```ts
findClosestMatch({ value: "cat", candidates: ["car", "dog"] });
// {"value":"car","index":0,"score":0.8222222222222222}
```

## Edge cases

An empty candidate list returns `undefined`. Throws `TypeError` when `candidates` is not an array, or `minimumScore` is not a number. Throws `RangeError` when `algorithm` is unknown, or `minimumScore` is not finite.

## Related

- [`findClosestMatches`](../find-closest-matches/find-closest-matches.md) Returns several candidates, best first.
