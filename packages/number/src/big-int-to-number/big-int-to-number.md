# `bigIntToNumber`

Converts a bigint to a number when it is inside the safe integer range.

## Import

```ts
import { bigIntToNumber } from "@sgx4u/number";
```

## Signature

```ts
function bigIntToNumber(value: bigint): number | undefined;
```

## Parameters

### `value`

- **Type:** `bigint`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read.

## Examples

```ts
bigIntToNumber(12n);
// 12
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`toBigInt`](../to-big-int/to-big-int.md) Converts a safe integer, an integer string, or a bigint to a bigint.
- [`isSafeNumberBigInt`](../is-safe-number-big-int/is-safe-number-big-int.md) Reports whether a bigint is inside the safe integer range.
