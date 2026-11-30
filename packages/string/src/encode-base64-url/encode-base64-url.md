# `encodeBase64URL`

Encodes `value` as URL-safe Base64 without padding.

## Import

```ts
import { encodeBase64URL } from "@sgx4u/string";
```

## Signature

```ts
function encodeBase64URL(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
encodeBase64URL("hi");
// "aGk"
```

## Edge cases

A non-string returns `undefined`.

## Related

- [`encodeBase64`](../encode-base64/encode-base64.md) Encodes standard Base64.
- [`decodeBase64`](../decode-base64/decode-base64.md) Decodes standard Base64.
- [`decodeBase64URL`](../decode-base64-url/decode-base64-url.md) Decodes URL-safe Base64.
- [`isBase64`](../is-base64/is-base64.md) Checks standard Base64 text.
- [`isBase64URL`](../is-base64-url/is-base64-url.md) Checks URL-safe Base64 text.

