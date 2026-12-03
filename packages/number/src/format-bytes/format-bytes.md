# `formatBytes`

Formats a byte count, or a bit count when `bits` is true. SI steps by 1000 and IEC by 1024. A unit the runtime cannot name falls back to an English symbol such as `KiB`.

## Import

```ts
import { formatBytes } from "@sgx4u/number";
```

## Signature

```ts
function formatBytes(
    formatBytesArguments: FormatBytesArgumentsType,
): string | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The byte count, or the bit count when `bits` is true.

### `locale`

- **Type:** `string | readonly string[]`
- **Required:** no
- **Default:** The runtime locale, read on each call.
- **Meaning:** Locale or locale list passed to `Intl`.

### `standard`

- **Type:** `ByteStandardType`
- **Required:** no
- **Default:** `"SI"`
- **Meaning:** `"SI"` steps by 1000. `"IEC"` steps by 1024.

### `bits`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** Whether `value` counts bits instead of bytes.

### `signed`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** Whether a positive value keeps a plus sign.

### `maximumFractionDigits`

- **Type:** `number`
- **Required:** no
- **Default:** `2`
- **Meaning:** Maximum number of digits after the decimal point.

## Examples

```ts
formatBytes({ value: 1024, bits: true, standard: "IEC", locale: "en-US" });
// "1 Kibit"
```

## Edge cases

Input the function cannot use returns `undefined`. A size that rounds up to the next unit at the requested precision is written in that unit, so `999999` is `1 MB`, not `1,000 kB`.

## Related

- [`parseBytes`](../parse-bytes/parse-bytes.md) Parses a byte or bit size into a count of bytes.
