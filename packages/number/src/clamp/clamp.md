# `clamp`

Clamps `value` to the inclusive interval `[lower, upper]`. `-0` is preserved when it is the bound that is hit or the value already inside the interval.

## Import

```ts
import { clamp } from "@sgx4u/number";
```

## Signature

```ts
function clamp(clampArguments: ClampArgumentsType): number | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The number to clamp.

### `lower`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Inclusive lower bound.

### `upper`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Inclusive upper bound.

## Examples

```ts
clamp({ value: 5, lower: 0, upper: 3 });
// 3
```

## Edge cases

A call throws a `RangeError` when `lower` is greater than `upper`. Input the function cannot use returns `undefined`.

## Related

- [`wrapNumber`](../wrap-number/wrap-number.md) Maps `value` into the half-open interval `[lower, upper)`.
- [`isInRange`](../is-in-range/is-in-range.md) Reports whether `value` lies in the range.
