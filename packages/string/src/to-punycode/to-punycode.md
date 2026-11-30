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
toPunycode("bücher.example");
// "xn--bcher-kva.example"

toPunycode("3");
// "3"
```

## Edge cases

A non-string returns `undefined`. ASCII labels are lowercased. A numeric
label such as `"3"` stays `"3"`; it is not expanded as an IPv4 address.
Empty labels and a trailing or leading dot return `undefined`.

## Related

- [`fromPunycode`](../from-punycode/from-punycode.md) Converts punycode to Unicode.
