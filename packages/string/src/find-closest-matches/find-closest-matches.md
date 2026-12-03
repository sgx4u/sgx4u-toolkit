# `findClosestMatches`

Returns the closest candidates, best first.

## Import

```ts
import { findClosestMatches } from "@sgx4u/string";
```

## Signature

```ts
function findClosestMatches(
    options: FindClosestMatchesOptionsType,
): ClosestMatchType[] | undefined;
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
- **Meaning:** Scores strictly below this number are skipped.

### `limit`

- **Type:** `number`
- **Required:** no
- **Default:** 5
- **Meaning:** How many matches to return. `0` returns an empty array. A negative number is rejected.

## Examples

```ts
findClosestMatches({ value: "cat", candidates: ["car", "dog"] });
// [{"value":"car","index":0,"score":0.8222222222222222},{"value":"dog","index":1,"score":0}]
```

## Edge cases

A non-string `value` returns `undefined`. Throws `TypeError` when `candidates` is not an array, or a number option has the wrong type. Throws `RangeError` when `algorithm` is unknown, `minimumScore` is not finite, or `limit` is negative or not an integer.

## Related

- [`findClosestMatch`](../find-closest-match/find-closest-match.md) Returns the single best candidate.
