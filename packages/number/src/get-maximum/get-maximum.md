# `getMaximum`

Returns the largest finite number in `values`. Any non-finite value, or an empty list, returns `undefined`.

## Import

```ts
import { getMaximum } from "@sgx4u/number";
```

## Signature

```ts
function getMaximum(values: readonly number[]): number | undefined;
```

## Parameters

### `values`

- **Type:** `readonly number[]`
- **Required:** yes
- **Default:**
- **Meaning:** The numbers to combine. The list is not mutated.

## Examples

```ts
getMaximum([3, 1, 2]);
// 3
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`getMinimum`](../get-minimum/get-minimum.md) Returns the smallest finite number in `values`.
- [`getExtent`](../get-extent/get-extent.md) Returns the minimum and maximum of `values`.
