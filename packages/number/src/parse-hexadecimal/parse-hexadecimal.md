# `parseHexadecimal`

Parses a hexadecimal integer, with an optional `0x` prefix.

## Import

```ts
import { parseHexadecimal } from "@sgx4u/number";
```

## Signature

```ts
function parseHexadecimal(value: string): number | bigint | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read.

## Examples

```ts
parseHexadecimal("0xff");
// 255
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`formatHexadecimal`](../format-hexadecimal/format-hexadecimal.md) Formats an integer as hexadecimal.
