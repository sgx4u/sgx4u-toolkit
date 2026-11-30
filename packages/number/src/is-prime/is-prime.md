# `isPrime`

Reports whether `value` is a prime number. Values below 2, non-integers, and integers outside the safe range return `false`.

## Import

```ts
import { isPrime } from "@sgx4u/number";
```

## Signature

```ts
function isPrime(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read.

## Examples

```ts
isPrime(2);
// true
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`isInteger`](../is-integer/is-integer.md) Reports whether `value` is an integer number.
