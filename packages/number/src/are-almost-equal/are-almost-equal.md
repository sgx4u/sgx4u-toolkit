# `areAlmostEqual`

Reports whether two finite numbers are within the absolute or relative tolerance. Defaults are `absoluteTolerance` `0` and `relativeTolerance` `Number.EPSILON * 8`.

## Import

```ts
import { areAlmostEqual } from "@sgx4u/number";
```

## Signature

```ts
function areAlmostEqual(
    areAlmostEqualArguments: AreAlmostEqualArgumentsType,
): boolean;
```

## Parameters

### `first`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The first finite number.

### `second`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The second finite number.

### `absoluteTolerance`

- **Type:** `number`
- **Required:** no
- **Default:** `0`
- **Meaning:** Absolute difference that still counts as equal.

### `relativeTolerance`

- **Type:** `number`
- **Required:** no
- **Default:** `Number.EPSILON * 8`
- **Meaning:** Relative difference that still counts as equal, scaled by the larger magnitude.

## Examples

```ts
areAlmostEqual({ first: 0.1 + 0.2, second: 0.3, absoluteTolerance: 1e-10 });
// true
```

## Edge cases

A value that fails the check returns `false`.

## Related

- [`stripImpreciseRemainder`](../strip-imprecise-remainder/strip-imprecise-remainder.md) Replaces a floating-point artifact such as `0.30000000000000004` with the nearby short decimal.
