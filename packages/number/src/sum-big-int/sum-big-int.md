# `sumBigInt`

Sums bigints. An empty list is `0n`.

## Import

```ts
import { sumBigInt } from "@sgx4u/number";
```

## Signature

```ts
function sumBigInt(values: readonly bigint[]): bigint;
```

## Parameters

### `values`

- **Type:** `readonly bigint[]`
- **Required:** yes
- **Default:**
- **Meaning:** The numbers to combine. The list is not mutated.

## Examples

```ts
sumBigInt([]);
// 0n
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`sum`](../sum/sum.md) Sums finite numbers with `sumPrecise`.
