# `getModulo`

Returns a non-negative remainder for a non-zero divisor. A divisor of zero returns `undefined`.

## Import

```ts
import { getModulo } from "@sgx4u/number";
```

## Signature

```ts
function getModulo(
    getModuloArguments: GetModuloArgumentsType,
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
- **Meaning:** The divisor. Zero returns `undefined`.

## Examples

```ts
getModulo({ dividend: -5, divisor: 2 });
// 1
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`getRemainder`](../get-remainder/get-remainder.md) Returns the JavaScript remainder.
