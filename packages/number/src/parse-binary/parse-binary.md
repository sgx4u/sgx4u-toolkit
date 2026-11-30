# `parseBinary`

Parses a binary integer, with an optional `0b` prefix.

## Import

```ts
import { parseBinary } from "@sgx4u/number";
```

## Signature

```ts
function parseBinary(value: string): number | bigint | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read.

## Examples

```ts
parseBinary("0b1010");
// 10
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`formatBinary`](../format-binary/format-binary.md) Formats an integer as binary.
