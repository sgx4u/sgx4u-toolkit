# `isPositive`

Reports whether `value` is a number greater than zero. Zero, `-0`, `NaN`, and non-numbers return `false`.

## Import

```ts
import { isPositive } from "@sgx4u/number";
```

## Signature

```ts
function isPositive(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read.

## Examples

```ts
isPositive(0.1);
// true
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`isNegative`](../is-negative/is-negative.md) Reports whether `value` is a number less than zero.
- [`isNonNegative`](../is-non-negative/is-non-negative.md) Reports whether `value` is a number greater than or equal to zero.
