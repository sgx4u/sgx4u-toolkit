# `getVariance`

Returns the variance. `sample` defaults to `true` and divides by `n - 1`. A sample with fewer than two values returns `undefined`. Population variance needs at least one value.

## Import

```ts
import { getVariance } from "@sgx4u/number";
```

## Signature

```ts
function getVariance(
    getVarianceArguments: GetVarianceArgumentsType,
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
getVariance({ values: [1, 2, 3], sample: false });
// 2 / 3
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`getStandardDeviation`](../get-standard-deviation/get-standard-deviation.md) Returns the square root of `getVariance`.
- [`mean`](../mean/mean.md) Returns the arithmetic mean.
