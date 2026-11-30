# `roundNumber`

Rounds `value` to `precision` decimal places. A negative precision rounds to tens, hundreds, and so on. The mode matches `Intl.NumberFormat` and defaults to `halfExpand`.

## Import

```ts
import { roundNumber } from "@sgx4u/number";
```

## Signature

```ts
function roundNumber(
    roundNumberArguments: RoundNumberArgumentsType,
): number | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The finite number to round.

### `precision`

- **Type:** `number`
- **Required:** no
- **Default:** `0`
- **Meaning:** Digits after the decimal point. A negative value rounds to tens and hundreds.

### `mode`

- **Type:** `RoundingModeType`
- **Required:** no
- **Default:** `"halfExpand"`
- **Meaning:** How halfway cases round.

## Examples

```ts
roundNumber({ value: 1.5 });
// 2
```

## Edge cases

A call throws a `RangeError` when `mode` is unknown or `precision` is not an integer from -308 to 308. Input the function cannot use returns `undefined`.

## Related

- [`ceilNumber`](../ceil-number/ceil-number.md) Rounds `value` toward positive infinity at `precision` decimal places.
- [`floorNumber`](../floor-number/floor-number.md) Rounds `value` toward negative infinity at `precision` decimal places.
- [`truncateNumber`](../truncate-number/truncate-number.md) Rounds `value` toward zero at `precision` decimal places.
