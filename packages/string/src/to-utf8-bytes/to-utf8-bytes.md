# `toUTF8Bytes`

Encodes `value` as UTF-8 bytes.

## Import

```ts
import { toUTF8Bytes } from "@sgx4u/string";
```

## Signature

```ts
function toUTF8Bytes(value: unknown): Uint8Array | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
toUTF8Bytes("hi");
// Uint8Array [104, 105]
```

## Edge cases

A non-string returns `undefined`.

## Related

- [`fromUTF8Bytes`](../from-utf8-bytes/from-utf8-bytes.md) Decodes UTF-8 bytes.

