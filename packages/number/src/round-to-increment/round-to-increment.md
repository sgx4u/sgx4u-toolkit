# `roundToIncrement`

Rounds `value` to the nearest multiple of a positive `increment`.

## Import

```ts
import { roundToIncrement } from "@sgx4u/number";
```

## Signature

```ts
function roundToIncrement(
    roundToIncrementArguments: RoundToIncrementArgumentsType,
): number | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The finite number to round.

### `increment`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Positive step the result must land on.

### `mode`

- **Type:** `RoundingModeType`
- **Required:** no
- **Default:** `"halfExpand"`
- **Meaning:** How halfway cases round.

## Examples

```ts
roundToIncrement({ value: 7, increment: 5 });
// 5
```

## Edge cases

A call throws a `RangeError` when `mode` is unknown. Input the function cannot use returns `undefined`.

## Related

- [`roundNumber`](../round-number/round-number.md) Rounds `value` to `precision` decimal places.
