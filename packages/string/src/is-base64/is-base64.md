# `isBase64`

Reports whether `value` is Base64 text.

## Import

```ts
import { isBase64 } from "@sgx4u/string";
```

## Signature

```ts
function isBase64(value: unknown): boolean;
function isBase64(options: IsBase64OptionsType): boolean;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `urlSafe`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** When `true`, the alphabet uses `-` and `_` instead of `+` and `/`.

### `padding`

- **Type:** `Base64PaddingType`
- **Required:** no
- **Default:** `"optional"`
- **Meaning:** Whether padding must be present.

## Examples

```ts
isBase64("value");
// false
```

## Edge cases

A non-string returns `false`. Throws `TypeError` when an option has the wrong type. Throws `RangeError` when `padding` is not `"required"` or `"optional"`.

## Related

- [`encodeBase64`](../encode-base64/encode-base64.md) Encodes standard Base64.
- [`decodeBase64`](../decode-base64/decode-base64.md) Decodes standard Base64.
- [`encodeBase64URL`](../encode-base64-url/encode-base64-url.md) Encodes URL-safe Base64 without padding.
- [`decodeBase64URL`](../decode-base64-url/decode-base64-url.md) Decodes URL-safe Base64.
- [`isBase64URL`](../is-base64-url/is-base64-url.md) Checks URL-safe Base64 text.
