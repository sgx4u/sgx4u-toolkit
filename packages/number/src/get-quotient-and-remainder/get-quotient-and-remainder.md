# `getQuotientAndRemainder`

Returns toward-zero quotient and the JavaScript remainder. A divisor of zero returns `undefined`.

## Import

```ts
import { getQuotientAndRemainder } from "@sgx4u/number";
```

## Signature

```ts
function getQuotientAndRemainder(
    getQuotientAndRemainderArguments: GetQuotientAndRemainderArgumentsType,
): QuotientAndRemainderType | undefined;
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
- **Meaning:** The divisor. Zero returns `undefined`.

## Examples

```ts
getQuotientAndRemainder({ dividend: 5, divisor: 2 });
// { quotient: 2, remainder: 1, }
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`getRemainder`](../get-remainder/get-remainder.md) Returns the JavaScript remainder.
- [`getModulo`](../get-modulo/get-modulo.md) Returns a non-negative remainder for a non-zero divisor.
