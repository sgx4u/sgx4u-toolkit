# `truncateNumber`

Rounds `value` toward zero at `precision` decimal places.

## Import

```ts
import { truncateNumber } from "@sgx4u/number";
```

## Signature

```ts
function truncateNumber(
    truncateNumberArguments: TruncateNumberArgumentsType,
): number | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The finite number to round toward zero.

### `precision`

- **Type:** `number`
- **Required:** no
- **Default:** `0`
- **Meaning:** Digits after the decimal point. A negative value rounds to tens and hundreds.

## Examples

```ts
truncateNumber({ value: -1.8 });
// -1
```

## Edge cases

A call throws a `RangeError` when `precision` is not an integer from -308 to 308. Input the function cannot use returns `undefined`.

## Related

- [`roundNumber`](../round-number/round-number.md) Rounds `value` to `precision` decimal places.
