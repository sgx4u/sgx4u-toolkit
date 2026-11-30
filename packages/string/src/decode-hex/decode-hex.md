# `decodeHex`

Decodes hexadecimal text to a string.

## Import

```ts
import { decodeHex } from "@sgx4u/string";
```

## Signature

```ts
function decodeHex(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
decodeHex("6869");
// "hi"
```

## Edge cases

A non-hex digit returns `undefined`.

## Related

- [`encodeHex`](../encode-hex/encode-hex.md) Encodes lowercase hexadecimal.
- [`isHexadecimal`](../is-hexadecimal/is-hexadecimal.md) Checks hexadecimal digits.

