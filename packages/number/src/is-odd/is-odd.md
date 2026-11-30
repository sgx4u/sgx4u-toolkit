# `isOdd`

Reports whether `value` is a finite odd integer. Fractions and non-numbers return `false`.

## Import

```ts
import { isOdd } from "@sgx4u/number";
```

## Signature

```ts
function isOdd(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read.

## Examples

```ts
isOdd(3);
// true
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`isEven`](../is-even/is-even.md) Reports whether `value` is a finite even integer.
