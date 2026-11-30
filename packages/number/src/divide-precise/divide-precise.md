# `dividePrecise`

Divides two decimal values. A divisor of `0` or `-0` returns `undefined`. A repeating result is rounded to 15 fractional digits, ties away from zero.

## Import

```ts
import { dividePrecise } from "@sgx4u/number";
```

## Signature

```ts
function dividePrecise(
    dividePreciseArguments: DividePreciseArgumentsType,
): number | undefined;
```

## Parameters

### `first`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The dividend.

### `second`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The divisor. `0` and `-0` return `undefined`.

## Examples

```ts
dividePrecise({ first: 1, second: 2 });
// 0.5
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`multiplyPrecise`](../multiply-precise/multiply-precise.md) Multiplies two decimal values.
- [`getRemainder`](../get-remainder/get-remainder.md) Returns the JavaScript remainder.
