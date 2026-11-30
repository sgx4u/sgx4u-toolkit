# `fromBase`

Parses digits in a base from 2 to 36. A safe integer is a number. A larger integer is a bigint.

## Import

```ts
import { fromBase } from "@sgx4u/number";
```

## Signature

```ts
function fromBase(
    fromBaseArguments: FromBaseArgumentsType,
): number | bigint | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Digits to parse, with an optional radix prefix.

### `base`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Radix from 2 to 36.

## Examples

```ts
fromBase({ value: "ff", base: 16 });
// 255
```

## Edge cases

A call throws a `RangeError` when `base` is outside 2 to 36. Input the function cannot use returns `undefined`.

## Related

- [`toBase`](../to-base/to-base.md) Converts an integer to digits in a base from 2 to 36.
- [`parseHexadecimal`](../parse-hexadecimal/parse-hexadecimal.md) Parses a hexadecimal integer, with an optional `0x` prefix.
