# `getSign`

Returns the sign of a finite number, including `-0`. Non-finite values return `undefined`.

## Import

```ts
import { getSign } from "@sgx4u/number";
```

## Signature

```ts
function getSign(value: number): number | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read.

## Examples

```ts
getSign(-4);
// -1
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`getAbsolute`](../get-absolute/get-absolute.md) Returns the absolute value of a finite number.
- [`isNegative`](../is-negative/is-negative.md) Reports whether `value` is a number less than zero.
