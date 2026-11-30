# `not`

Negates a primitive boolean, with the same result as `toggle`.

## Import

```ts
import { not } from "@sgx4u/boolean";
```

## Signature

```ts
function not(value: unknown): boolean | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The boolean to negate. `not` is the logic-gate name. A value that is not a primitive boolean returns `undefined`. The function does not coerce with `!!` and never throws.

## Examples

```ts
not(true);
// false

not("true");
// undefined
```

## Edge cases

`true` becomes `false` and `false` becomes `true`. `0`, `"false"`, `null`, and `new Boolean(true)` return `undefined`. `not` does not throw.

## Related

- [`toggle`](../toggle/toggle.md) returns the same result. `toggle` is the everyday name.
- [`negate`](../negate/negate.md) inverts a predicate instead of a boolean.
