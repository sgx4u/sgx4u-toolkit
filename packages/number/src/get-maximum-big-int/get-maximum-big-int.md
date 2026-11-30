# `getMaximumBigInt`

Returns the largest bigint. An empty list returns `undefined`.

## Import

```ts
import { getMaximumBigInt } from "@sgx4u/number";
```

## Signature

```ts
function getMaximumBigInt(values: readonly bigint[]): bigint | undefined;
```

## Parameters

### `values`

- **Type:** `readonly bigint[],`
- **Required:** yes
- **Default:**
- **Meaning:** The numbers to combine. The list is not mutated.

## Examples

```ts
getMaximumBigInt([3n, 1n]);
// 3n
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`getMinimumBigInt`](../get-minimum-big-int/get-minimum-big-int.md) Returns the smallest bigint.
