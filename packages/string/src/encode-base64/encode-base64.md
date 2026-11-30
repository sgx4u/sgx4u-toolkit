# `encodeBase64`

Encodes `value` as standard Base64.

## Import

```ts
import { encodeBase64 } from "@sgx4u/string";
```

## Signature

```ts
function encodeBase64(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
encodeBase64("hi");
// "aGk="
```

## Edge cases

A non-string returns `undefined`.

## Related

- [`decodeBase64`](../decode-base64/decode-base64.md) Decodes standard Base64.
- [`encodeBase64URL`](../encode-base64-url/encode-base64-url.md) Encodes URL-safe Base64 without padding.
- [`decodeBase64URL`](../decode-base64-url/decode-base64-url.md) Decodes URL-safe Base64.
- [`isBase64`](../is-base64/is-base64.md) Checks standard Base64 text.
- [`isBase64URL`](../is-base64-url/is-base64-url.md) Checks URL-safe Base64 text.

