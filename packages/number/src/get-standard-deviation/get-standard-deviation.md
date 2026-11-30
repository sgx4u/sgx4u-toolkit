# `getStandardDeviation`

Returns the square root of `getVariance`.

## Import

```ts
import { getStandardDeviation } from "@sgx4u/number";
```

## Signature

```ts
function getStandardDeviation(
    getStandardDeviationArguments: GetStandardDeviationArgumentsType,
): number | undefined;
```

## Parameters

### `values`

- **Type:** `readonly number[]`
- **Required:** yes
- **Default:**
- **Meaning:** The numbers to combine. The list is not mutated.

### `sample`

- **Type:** `boolean`
- **Required:** no
- **Default:** `true`
- **Meaning:** Whether to divide by `n - 1` instead of `n`.

## Examples

```ts
getStandardDeviation({ values: [1, 2, 3], sample: false });
// Math.sqrt(2 / 3)
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`getVariance`](../get-variance/get-variance.md) Returns the variance.
- [`getZScore`](../get-z-score/get-z-score.md) Returns the z-score from `values`, or from `mean` and `standardDeviation`.
- [`mean`](../mean/mean.md) Returns the arithmetic mean.
