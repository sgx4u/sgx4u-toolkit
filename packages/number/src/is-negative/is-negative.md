# `isNegative`

Reports whether `value` is a number less than zero. Zero, `-0`, and non-numbers return `false`.

## Import

```ts
import { isNegative } from "@sgx4u/number";
```

## Signature

```ts
function isNegative(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read.

## Examples

```ts
isNegative(-0.1);
// true
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`isPositive`](../is-positive/is-positive.md) Reports whether `value` is a number greater than zero.
- [`isNonPositive`](../is-non-positive/is-non-positive.md) Reports whether `value` is a number less than or equal to zero.
