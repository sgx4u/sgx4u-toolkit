# `toBigInt`

Converts a safe integer, an integer string, or a bigint to a bigint. Non-integers and other strings return `undefined`.

## Import

```ts
import { toBigInt } from "@sgx4u/number";
```

## Signature

```ts
function toBigInt(value: number | string | bigint): bigint | undefined;
```

## Parameters

### `value`

- **Type:** `number | string | bigint`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read.

## Examples

```ts
toBigInt("42");
// 42n
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`bigIntToNumber`](../big-int-to-number/big-int-to-number.md) Converts a bigint to a number when it is inside the safe integer range.
- [`isBigInt`](../is-big-int/is-big-int.md) Reports whether `value` is a bigint.
