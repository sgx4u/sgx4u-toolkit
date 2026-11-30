# `getZScore`

Returns the z-score from `values`, or from `mean` and `standardDeviation`. A deviation of zero returns `undefined`.

## Import

```ts
import { getZScore } from "@sgx4u/number";
```

## Signature

```ts
function getZScore(
    getZScoreArguments: GetZScoreArgumentsType,
): number | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The observation to score.

### `values`

- **Type:** `readonly number[]`
- **Required:** no
- **Default:** Omitted. Pass `values`, or pass `mean` and `standardDeviation`.
- **Meaning:** The sample used to compute the mean and deviation.

### `mean`

- **Type:** `number`
- **Required:** no
- **Default:** Omitted. Required when `values` is omitted.
- **Meaning:** Center used when `values` is omitted.

### `standardDeviation`

- **Type:** `number`
- **Required:** no
- **Default:** Omitted. Required when `values` is omitted.
- **Meaning:** Spread used when `values` is omitted. Zero returns `undefined`.

### `sample`

- **Type:** `boolean`
- **Required:** no
- **Default:** `true`
- **Meaning:** Whether to divide by `n - 1` instead of `n`.

## Examples

```ts
getZScore({ value: 2, mean: 0, standardDeviation: 1 });
// 2
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`getStandardDeviation`](../get-standard-deviation/get-standard-deviation.md) Returns the square root of `getVariance`.
- [`mean`](../mean/mean.md) Returns the arithmetic mean.
