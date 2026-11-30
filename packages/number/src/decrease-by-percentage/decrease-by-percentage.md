# `decreaseByPercentage`

Subtracts a percentage of `value` from `value`.

## Import

```ts
import { decreaseByPercentage } from "@sgx4u/number";
```

## Signature

```ts
function decreaseByPercentage(
    decreaseByPercentageArguments: DecreaseByPercentageArgumentsType,
): number | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The number to decrease.

### `percent`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Percentage points. `25` means 25 percent.

## Examples

```ts
decreaseByPercentage({ value: 200, percent: 10 });
// 180
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`increaseByPercentage`](../increase-by-percentage/increase-by-percentage.md) Adds a percentage of `value` to `value`.
