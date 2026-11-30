# `fromUTF8Bytes`

Decodes UTF-8 bytes to a string.

## Import

```ts
import { fromUTF8Bytes } from "@sgx4u/string";
```

## Signature

```ts
function fromUTF8Bytes(bytes: unknown): string | undefined;
```

## Parameters

### `bytes`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The UTF-8 bytes to decode.

## Examples

```ts
fromUTF8Bytes(new Uint8Array([104, 105]));
// "hi"
```

## Edge cases

A plain array returns `undefined`.

## Related

- [`toUTF8Bytes`](../to-utf8-bytes/to-utf8-bytes.md) Encodes UTF-8 bytes.

