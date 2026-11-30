# `clampBigInt`

Clamps a bigint to an inclusive range.

## Import

```ts
import { clampBigInt } from "@sgx4u/number";
```

## Signature

```ts
function clampBigInt(
    clampBigIntArguments: ClampBigIntArgumentsType,
): bigint | undefined;
```

## Parameters

### `value`

- **Type:** `bigint`
- **Required:** yes
- **Default:**
- **Meaning:** The bigint to clamp.

### `lower`

- **Type:** `bigint`
- **Required:** yes
- **Default:**
- **Meaning:** Inclusive lower bound.

### `upper`

- **Type:** `bigint`
- **Required:** yes
- **Default:**
- **Meaning:** Inclusive upper bound.

## Examples

```ts
clampBigInt({ value: 5n, lower: 0n, upper: 3n });
// 3n
```

## Edge cases

A call throws a `RangeError` when `lower` is greater than `upper`. Input the function cannot use returns `undefined`.

## Related

- [`clamp`](../clamp/clamp.md) Clamps `value` to the inclusive interval `[lower, upper]`.
- [`isInRangeBigInt`](../is-in-range-big-int/is-in-range-big-int.md) Reports whether a bigint lies in a half-open range by default.
