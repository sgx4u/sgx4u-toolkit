# `getLeastCommonMultipleBigInt`

Returns the non-negative least common multiple of two or more bigints.

## Import

```ts
import { getLeastCommonMultipleBigInt } from "@sgx4u/number";
```

## Signature

```ts
function getLeastCommonMultipleBigInt(
    getLeastCommonMultipleBigIntArguments: GetLeastCommonMultipleBigIntArgumentsType,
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
getLeastCommonMultipleBigInt({ values: [4n, 6n] });
// 12n
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`getLeastCommonMultiple`](../get-least-common-multiple/get-least-common-multiple.md) Returns the non-negative least common multiple of two or more safe integers.
