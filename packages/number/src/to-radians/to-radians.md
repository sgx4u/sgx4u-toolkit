# `toRadians`

Converts degrees to radians. A non-finite value returns `undefined`.

## Import

```ts
import { toRadians } from "@sgx4u/number";
```

## Signature

```ts
function toRadians(degrees: number): number | undefined;
```

## Parameters

### `degrees`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The angle in degrees.

## Examples

```ts
toRadians(180);
// Math.PI
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`toDegrees`](../to-degrees/to-degrees.md) Converts radians to degrees.
