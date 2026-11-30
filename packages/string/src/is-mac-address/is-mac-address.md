# `isMACAddress`

Reports whether `value` is a 48-bit MAC address.

## Import

```ts
import { isMACAddress } from "@sgx4u/string";
```

## Signature

```ts
function isMACAddress(value: unknown): boolean;
function isMACAddress(options: IsMACAddressOptionsType): boolean;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `format`

- **Type:** `MACAddressFormatType`
- **Required:** no
- **Default:** `"any"`
- **Meaning:** Which grouping to accept.

## Examples

```ts
isMACAddress("value");
// false
```

## Edge cases

A non-string returns `false`.

