# `isHexadecimal`

Reports whether `value` is hexadecimal digits with no `0x` prefix.

## Import

```ts
import { isHexadecimal } from "@sgx4u/string";
```

## Signature

```ts
function isHexadecimal(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isHexadecimal("dead");
// true
```

## Edge cases

An empty string and `0x10` return `false`.

## Related

- [`encodeHex`](../encode-hex/encode-hex.md) Encodes lowercase hexadecimal.
- [`decodeHex`](../decode-hex/decode-hex.md) Decodes hexadecimal text.

