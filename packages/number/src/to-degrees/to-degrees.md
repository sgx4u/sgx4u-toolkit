# `toDegrees`

Converts radians to degrees. A non-finite value returns `undefined`.

## Import

```ts
import { toDegrees } from "@sgx4u/number";
```

## Signature

```ts
function toDegrees(radians: number): number | undefined;
```

## Parameters

### `radians`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The angle in radians.

## Examples

```ts
toDegrees(Math.PI);
// 180
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`toRadians`](../to-radians/to-radians.md) Converts degrees to radians.
