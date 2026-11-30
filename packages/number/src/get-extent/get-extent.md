# `getExtent`

Returns the minimum and maximum of `values`. Any non-finite value, or an empty list, returns `undefined`.

## Import

```ts
import { getExtent } from "@sgx4u/number";
```

## Signature

```ts
function getExtent(values: readonly number[]): NumberExtentType | undefined;
```

## Parameters

### `values`

- **Type:** `readonly number[],`
- **Required:** yes
- **Default:**
- **Meaning:** The numbers to combine. The list is not mutated.

## Examples

```ts
getExtent([3, 1, 2]);
// { minimum: 1, maximum: 3 }
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`getMinimum`](../get-minimum/get-minimum.md) Returns the smallest finite number in `values`.
- [`getMaximum`](../get-maximum/get-maximum.md) Returns the largest finite number in `values`.
