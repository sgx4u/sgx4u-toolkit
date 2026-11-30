# `encodeHex`

Encodes `value` as lowercase hexadecimal.

## Import

```ts
import { encodeHex } from "@sgx4u/string";
```

## Signature

```ts
function encodeHex(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
encodeHex("hi");
// "6869"
```

## Edge cases

A non-string returns `undefined`.

## Related

- [`decodeHex`](../decode-hex/decode-hex.md) Decodes hexadecimal text.
- [`isHexadecimal`](../is-hexadecimal/is-hexadecimal.md) Checks hexadecimal digits.

