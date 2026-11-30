# `toBase`

Converts an integer to digits in a base from 2 to 36. A bigint keeps full precision. A number outside the safe integer range returns `undefined`.

## Import

```ts
import { toBase } from "@sgx4u/number";
```

## Signature

```ts
function toBase(toBaseArguments: ToBaseArgumentsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `number | bigint`
- **Required:** yes
- **Default:**
- **Meaning:** The integer to write. A bigint keeps full precision.

### `base`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Radix from 2 to 36.

### `prefix`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** Whether to include the `0` radix prefix, such as `0x`.

### `minimumDigits`

- **Type:** `number`
- **Required:** no
- **Default:** `1`
- **Meaning:** Minimum number of digits. Shorter results are padded on the left.

## Examples

```ts
toBase({ value: 255, base: 16, prefix: true });
// "0xff"
```

## Edge cases

A call throws a `RangeError` when `base` is outside 2 to 36 or `minimumDigits` is not a positive integer.

## Related

- [`fromBase`](../from-base/from-base.md) Parses digits in a base from 2 to 36.
- [`formatHexadecimal`](../format-hexadecimal/format-hexadecimal.md) Formats an integer as hexadecimal.
