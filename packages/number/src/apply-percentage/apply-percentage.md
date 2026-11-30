# `applyPercentage`

Returns `value * (percent / 100)`.

## Import

```ts
import { applyPercentage } from "@sgx4u/number";
```

## Signature

```ts
function applyPercentage(
    applyPercentageArguments: ApplyPercentageArgumentsType,
): number | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The number the percentage is taken from.

### `percent`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Percentage points. `25` means 25 percent.

## Examples

```ts
applyPercentage({ value: 200, percent: 10 });
// 20
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`increaseByPercentage`](../increase-by-percentage/increase-by-percentage.md) Adds a percentage of `value` to `value`.
- [`decreaseByPercentage`](../decrease-by-percentage/decrease-by-percentage.md) Subtracts a percentage of `value` from `value`.
