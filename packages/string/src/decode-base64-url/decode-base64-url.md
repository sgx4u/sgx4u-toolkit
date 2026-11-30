# `decodeBase64URL`

Decodes URL-safe Base64 to a string.

## Import

```ts
import { decodeBase64URL } from "@sgx4u/string";
```

## Signature

```ts
function decodeBase64URL(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
decodeBase64URL("aGk");
// "hi"
```

## Edge cases

Standard `+` and `/` are rejected.

## Related

- [`encodeBase64`](../encode-base64/encode-base64.md) Encodes standard Base64.
- [`decodeBase64`](../decode-base64/decode-base64.md) Decodes standard Base64.
- [`encodeBase64URL`](../encode-base64-url/encode-base64-url.md) Encodes URL-safe Base64 without padding.
- [`isBase64`](../is-base64/is-base64.md) Checks standard Base64 text.
- [`isBase64URL`](../is-base64-url/is-base64-url.md) Checks URL-safe Base64 text.

