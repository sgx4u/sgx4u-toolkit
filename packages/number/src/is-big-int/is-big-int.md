# `isBigInt`

Reports whether `value` is a bigint.

## Import

```ts
import { isBigInt } from "@sgx4u/number";
```

## Signature

```ts
function isBigInt(value: unknown): value is bigint;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read.

## Examples

```ts
isBigInt(1n);
// true
```

## Edge cases

A value that fails the check returns `false`.

## Related

- [`toBigInt`](../to-big-int/to-big-int.md) Converts a safe integer, an integer string, or a bigint to a bigint.
- [`isNumber`](../is-number/is-number.md) Reports whether `value` is a number.
