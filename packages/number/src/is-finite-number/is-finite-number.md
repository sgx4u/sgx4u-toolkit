# `isFiniteNumber`

Reports whether `value` is a finite number. `NaN` and both infinities return `false`.

## Import

```ts
import { isFiniteNumber } from "@sgx4u/number";
```

## Signature

```ts
function isFiniteNumber(value: unknown): value is number;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read.

## Examples

```ts
isFiniteNumber(0);
// true
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`isNumber`](../is-number/is-number.md) Reports whether `value` is a number.
- [`parseFiniteNumber`](../parse-finite-number/parse-finite-number.md) Parses a finite number from a number or a plain decimal string.
