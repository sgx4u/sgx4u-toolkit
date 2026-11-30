# `isBase64URL`

Reports whether `value` is URL-safe Base64.

## Import

```ts
import { isBase64URL } from "@sgx4u/string";
```

## Signature

```ts
function isBase64URL(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isBase64URL("value");
// false
```

## Edge cases

A non-string returns `false`.

## Related

- [`encodeBase64`](../encode-base64/encode-base64.md) Encodes standard Base64.
- [`decodeBase64`](../decode-base64/decode-base64.md) Decodes standard Base64.
- [`encodeBase64URL`](../encode-base64-url/encode-base64-url.md) Encodes URL-safe Base64 without padding.
- [`decodeBase64URL`](../decode-base64-url/decode-base64-url.md) Decodes URL-safe Base64.
- [`isBase64`](../is-base64/is-base64.md) Checks standard Base64 text.

