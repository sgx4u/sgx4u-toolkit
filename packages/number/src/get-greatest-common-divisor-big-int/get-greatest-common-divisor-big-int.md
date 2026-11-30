# `getGreatestCommonDivisorBigInt`

Returns the non-negative greatest common divisor of two or more bigints.

## Import

```ts
import { getGreatestCommonDivisorBigInt } from "@sgx4u/number";
```

## Signature

```ts
function getGreatestCommonDivisorBigInt(
    getGreatestCommonDivisorBigIntArguments: GetGreatestCommonDivisorBigIntArgumentsType,
): bigint | undefined;
```

## Parameters

### `values`

- **Type:** `readonly bigint[]`
- **Required:** yes
- **Default:**
- **Meaning:** Two or more bigints.

## Examples

```ts
getGreatestCommonDivisorBigInt({ values: [12n, 18n] });
// 6n
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`getGreatestCommonDivisor`](../get-greatest-common-divisor/get-greatest-common-divisor.md) Returns the non-negative greatest common divisor of two or more safe integers.
