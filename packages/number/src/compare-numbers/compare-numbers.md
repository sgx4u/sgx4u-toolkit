# `compareNumbers`

Compares two numbers. Returns `-1`, `0`, or `1`. `NaN` and non-numbers return `undefined`. `-0` and `0` compare equal.

## Import

```ts
import { compareNumbers } from "@sgx4u/number";
```

## Signature

```ts
function compareNumbers(
    compareNumbersArguments: CompareNumbersArgumentsType,
): -1 | 0 | 1 | undefined;
```

## Parameters

### `first`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The first number.

### `second`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The second number.

## Examples

```ts
compareNumbers({ first: 1, second: 2 });
// -1
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`getMinimum`](../get-minimum/get-minimum.md) Returns the smallest finite number in `values`.
- [`getMaximum`](../get-maximum/get-maximum.md) Returns the largest finite number in `values`.
