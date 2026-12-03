# `toSignificantDigits`

Rounds `value` to `digits` significant digits. More than 17 digits returns the finite value unchanged.

## Import

```ts
import { toSignificantDigits } from "@sgx4u/number";
```

## Signature

```ts
function toSignificantDigits(
    toSignificantDigitsArguments: ToSignificantDigitsArgumentsType,
): number | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The finite number to round.

### `digits`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** How many significant digits to keep.

### `mode`

- **Type:** `RoundingModeType`
- **Required:** no
- **Default:** `"halfExpand"`
- **Meaning:** How halfway cases round.

## Examples

```ts
toSignificantDigits({ value: 12345, digits: 2 });
// 12000

toSignificantDigits({ value: 12345, digits: 4 });
// 12350
```

## Edge cases

A call throws a `RangeError` when `digits` is not a positive integer or `mode` is unknown. Input the function cannot use returns `undefined`.

## Related

- [`roundNumber`](../round-number/round-number.md) Rounds `value` to `precision` decimal places.
