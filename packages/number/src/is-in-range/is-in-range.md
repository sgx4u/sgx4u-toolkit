# `isInRange`

Reports whether `value` lies in the range. The range is half-open `[start, end)` unless `includeStart` or `includeEnd` says otherwise.

## Import

```ts
import { isInRange } from "@sgx4u/number";
```

## Signature

```ts
function isInRange(isInRangeArguments: IsInRangeArgumentsType): boolean;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The number to test.

### `start`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Start of the range. Included unless `includeStart` is false.

### `end`

- **Type:** `number`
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
isInRange({ value: 0, start: 0, end: 2 });
// true
```

## Edge cases

A value that fails the check returns `false`.

## Related

- [`clamp`](../clamp/clamp.md) Clamps `value` to the inclusive interval `[lower, upper]`.
- [`isInRangeBigInt`](../is-in-range-big-int/is-in-range-big-int.md) Reports whether a bigint lies in a half-open range by default.
