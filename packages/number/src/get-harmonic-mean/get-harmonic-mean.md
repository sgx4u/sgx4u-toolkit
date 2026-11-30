# `getHarmonicMean`

Returns the harmonic mean. An empty list, a zero, or a set whose reciprocals cancel returns `undefined`.

## Import

```ts
import { getHarmonicMean } from "@sgx4u/number";
```

## Signature

```ts
function getHarmonicMean(values: readonly number[]): number | undefined;
```

## Parameters

### `values`

- **Type:** `readonly number[]`
- **Required:** yes
- **Default:**
- **Meaning:** The numbers to combine. The list is not mutated.

## Examples

```ts
getHarmonicMean([1, 2]);
// 4 / 3
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`getGeometricMean`](../get-geometric-mean/get-geometric-mean.md) Returns the geometric mean.
- [`mean`](../mean/mean.md) Returns the arithmetic mean.
