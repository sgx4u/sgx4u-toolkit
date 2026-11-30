# `getMinimumBigInt`

Returns the smallest bigint. An empty list returns `undefined`.

## Import

```ts
import { getMinimumBigInt } from "@sgx4u/number";
```

## Signature

```ts
function getMinimumBigInt(values: readonly bigint[]): bigint | undefined;
```

## Parameters

### `values`

- **Type:** `readonly bigint[],`
- **Required:** yes
- **Default:**
- **Meaning:** The numbers to combine. The list is not mutated.

## Examples

```ts
getMinimumBigInt([3n, 1n, 2n]);
// 1n
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`getMaximumBigInt`](../get-maximum-big-int/get-maximum-big-int.md) Returns the largest bigint.
- [`getMinimum`](../get-minimum/get-minimum.md) Returns the smallest finite number in `values`.
