# `getRemainder`

Returns the JavaScript remainder. A divisor of `0` or `-0` returns `undefined`.

## Import

```ts
import { getRemainder } from "@sgx4u/number";
```

## Signature

```ts
function getRemainder(
    getRemainderArguments: GetRemainderArgumentsType,
): number | undefined;
```

## Parameters

### `dividend`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The number being divided.

### `divisor`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The divisor. `0` and `-0` return `undefined`.

## Examples

```ts
getRemainder({ dividend: 5, divisor: 2 });
// 1
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`getModulo`](../get-modulo/get-modulo.md) Returns a non-negative remainder for a non-zero divisor.
- [`getQuotientAndRemainder`](../get-quotient-and-remainder/get-quotient-and-remainder.md) Returns toward-zero quotient and the JavaScript remainder.
