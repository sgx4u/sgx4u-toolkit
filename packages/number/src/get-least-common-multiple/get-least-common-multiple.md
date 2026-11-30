# `getLeastCommonMultiple`

Returns the non-negative least common multiple of two or more safe integers. The result is `undefined` when it would exceed `Number.MAX_SAFE_INTEGER`.

## Import

```ts
import { getLeastCommonMultiple } from "@sgx4u/number";
```

## Signature

```ts
function getLeastCommonMultiple(
    getLeastCommonMultipleArguments: GetLeastCommonMultipleArgumentsType,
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
getLeastCommonMultiple({ values: [4, 6] });
// 12
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`getGreatestCommonDivisor`](../get-greatest-common-divisor/get-greatest-common-divisor.md) Returns the non-negative greatest common divisor of two or more safe integers.
