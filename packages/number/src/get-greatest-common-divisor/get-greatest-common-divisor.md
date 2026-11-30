# `getGreatestCommonDivisor`

Returns the non-negative greatest common divisor of two or more safe integers.

## Import

```ts
import { getGreatestCommonDivisor } from "@sgx4u/number";
```

## Signature

```ts
function getGreatestCommonDivisor(
    getGreatestCommonDivisorArguments: GetGreatestCommonDivisorArgumentsType,
): number | undefined;
```

## Parameters

### `values`

- **Type:** `readonly number[]`
- **Required:** yes
- **Default:**
- **Meaning:** Two or more safe integers.

## Examples

```ts
getGreatestCommonDivisor({ values: [12, 18, 30] });
// 6
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`getLeastCommonMultiple`](../get-least-common-multiple/get-least-common-multiple.md) Returns the non-negative least common multiple of two or more safe integers.
