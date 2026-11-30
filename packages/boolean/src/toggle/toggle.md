# `toggle`

Flips a primitive boolean, with the same result as `not`.

## Import

```ts
import { toggle } from "@sgx4u/boolean";
```

## Signature

```ts
function toggle(value: unknown): boolean | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The boolean to flip. `toggle` is the everyday name. A value that is not a primitive boolean returns `undefined`. The function never throws.

## Examples

```ts
toggle(false);
// true

toggle(1);
// undefined
```

## Edge cases

`true` becomes `false` and `false` becomes `true`. Any non-boolean returns `undefined`. `toggle` does not throw.

## Related

- [`not`](../not/not.md) returns the same result. `not` is the logic-gate name.
