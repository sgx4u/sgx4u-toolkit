# `parseBytes`

Parses a byte or bit size into a count of bytes. `"1.34 kB"` is `1340` and `"1 KiB"` is `1024`. Bit units are divided by 8.

## Import

```ts
import { parseBytes } from "@sgx4u/number";
```

## Signature

```ts
function parseBytes(
    parseBytesArguments: ParseBytesArgumentsType,
): number | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The byte or bit size text, such as `"1.34 kB"` or `"1 KiB"`.

### `standard`

- **Type:** `"SI" | "IEC" | "auto"`
- **Required:** no
- **Default:** `"auto"`
- **Meaning:** `"auto"` follows the unit text. `"SI"` and `"IEC"` force that scale.

## Examples

```ts
parseBytes({ value: "1.34 kB" });
// 1340
```

## Edge cases

A call throws a `RangeError` when `standard` is not `"SI"`, `"IEC"`, or `"auto"`. Input the function cannot use returns `undefined`.

## Related

- [`formatBytes`](../format-bytes/format-bytes.md) Formats a byte count, or a bit count when `bits` is true.
