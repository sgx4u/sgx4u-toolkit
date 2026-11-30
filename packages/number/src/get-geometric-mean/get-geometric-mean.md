# `getGeometricMean`

Returns the geometric mean. Any value that is not a positive finite number returns `undefined`.

## Import

```ts
import { getGeometricMean } from "@sgx4u/number";
```

## Signature

```ts
function getGeometricMean(values: readonly number[]): number | undefined;
```

## Parameters

### `values`

- **Type:** `readonly number[],`
- **Required:** yes
- **Default:**
- **Meaning:** The numbers to combine. The list is not mutated.

## Examples

```ts
getGeometricMean([1, 4]);
// 2
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`getHarmonicMean`](../get-harmonic-mean/get-harmonic-mean.md) Returns the harmonic mean.
- [`mean`](../mean/mean.md) Returns the arithmetic mean.
