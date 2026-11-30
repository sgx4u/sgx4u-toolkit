# `ceilNumber`

Rounds `value` toward positive infinity at `precision` decimal places.

## Import

```ts
import { ceilNumber } from "@sgx4u/number";
```

## Signature

```ts
function ceilNumber(
    ceilNumberArguments: CeilNumberArgumentsType,
): number | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The finite number to round toward positive infinity.

### `precision`

- **Type:** `number`
- **Required:** no
- **Default:** `0`
- **Meaning:** Digits after the decimal point. A negative value rounds to tens and hundreds.

## Examples

```ts
ceilNumber({ value: 1.2 });
// 2
```

## Edge cases

A call throws a `RangeError` when `precision` is not an integer from -308 to 308. Input the function cannot use returns `undefined`.

## Related

- [`roundNumber`](../round-number/round-number.md) Rounds `value` to `precision` decimal places.
- [`floorNumber`](../floor-number/floor-number.md) Rounds `value` toward negative infinity at `precision` decimal places.
