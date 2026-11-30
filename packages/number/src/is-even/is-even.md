# `isEven`

Reports whether `value` is a finite even integer. Fractions and non-numbers return `false`.

## Import

```ts
import { isEven } from "@sgx4u/number";
```

## Signature

```ts
function isEven(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read.

## Examples

```ts
isEven(2);
// true
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`isOdd`](../is-odd/is-odd.md) Reports whether `value` is a finite odd integer.
- [`isInteger`](../is-integer/is-integer.md) Reports whether `value` is an integer number.
