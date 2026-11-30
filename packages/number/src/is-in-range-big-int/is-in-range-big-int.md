# `isInRangeBigInt`

Reports whether a bigint lies in a half-open range by default.

## Import

```ts
import { isInRangeBigInt } from "@sgx4u/number";
```

## Signature

```ts
function isInRangeBigInt(
    isInRangeBigIntArguments: IsInRangeBigIntArgumentsType,
): boolean;
```

## Parameters

### `value`

- **Type:** `bigint`
- **Required:** yes
- **Default:**
- **Meaning:** The bigint to test.

### `start`

- **Type:** `bigint`
- **Required:** yes
- **Default:**
- **Meaning:** Start of the range. Included unless `includeStart` is false.

### `end`

- **Type:** `bigint`
- **Required:** yes
- **Default:**
- **Meaning:** End of the range. Excluded unless `includeEnd` is true.

### `includeStart`

- **Type:** `boolean`
- **Required:** no
- **Default:** `true`
- **Meaning:** Whether `start` itself is inside the range.

### `includeEnd`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** Whether `end` itself is inside the range.

## Examples

```ts
isInRangeBigInt({ value: 1n, start: 0n, end: 2n });
// true
```

## Edge cases

A value that fails the check returns `false`.

## Related

- [`isInRange`](../is-in-range/is-in-range.md) Reports whether `value` lies in the range.
- [`clampBigInt`](../clamp-big-int/clamp-big-int.md) Clamps a bigint to an inclusive range.
