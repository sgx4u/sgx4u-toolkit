# `toPunycode`

Converts a domain or label to ASCII punycode.

## Import

```ts
import { toPunycode } from "@sgx4u/string";
```

## Signature

```ts
function toPunycode(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
toPunycode("hi");
// "hi"
```

## Edge cases

A non-string returns `undefined`.

## Related

- [`fromPunycode`](../from-punycode/from-punycode.md) Converts punycode to Unicode.

