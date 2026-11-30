# `increaseByPercentage`

Adds a percentage of `value` to `value`.

## Import

```ts
import { increaseByPercentage } from "@sgx4u/number";
```

## Signature

```ts
function increaseByPercentage(
    increaseByPercentageArguments: IncreaseByPercentageArgumentsType,
): number | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The number to increase.

### `percent`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Percentage points. `25` means 25 percent.

## Examples

```ts
increaseByPercentage({ value: 200, percent: 10 });
// 220
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`applyPercentage`](../apply-percentage/apply-percentage.md) Returns `value * (percent / 100)`.
- [`decreaseByPercentage`](../decrease-by-percentage/decrease-by-percentage.md) Subtracts a percentage of `value` from `value`.
