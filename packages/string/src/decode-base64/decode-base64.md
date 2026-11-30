# `decodeBase64`

Decodes standard Base64 to a string.

## Import

```ts
import { decodeBase64 } from "@sgx4u/string";
```

## Signature

```ts
function decodeBase64(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
decodeBase64("aGk=");
// "hi"
```

## Edge cases

`???` returns `undefined`.

## Related

- [`encodeBase64`](../encode-base64/encode-base64.md) Encodes standard Base64.
- [`encodeBase64URL`](../encode-base64-url/encode-base64-url.md) Encodes URL-safe Base64 without padding.
- [`decodeBase64URL`](../decode-base64-url/decode-base64-url.md) Decodes URL-safe Base64.
- [`isBase64`](../is-base64/is-base64.md) Checks standard Base64 text.
- [`isBase64URL`](../is-base64-url/is-base64-url.md) Checks URL-safe Base64 text.

