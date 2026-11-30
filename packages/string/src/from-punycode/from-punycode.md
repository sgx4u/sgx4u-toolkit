# `fromPunycode`

Converts a punycode domain or label to Unicode.

## Import

```ts
import { fromPunycode } from "@sgx4u/string";
```

## Signature

```ts
function fromPunycode(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
fromPunycode("xn--bcher-kva.example");
// "bücher.example"

fromPunycode("3");
// "3"
```

## Edge cases

Input is mapped with NFKC and lowercased before the label is read, so
`"mu\u0308nchen"` (NFD) encodes the same as `"münchen"`, and fullwidth
`"ｅｘａｍｐｌｅ"` becomes `"example"`. `ß` stays `ß` (not `"ss"`) and
`ς` stays `ς` (not `σ`), which matches the URL parser's non-transitional
processing.

This mapping is not a full UTS #46 implementation. Default-ignorable
characters such as a soft hyphen or a zero-width space are not stripped,
and U+3002 is not treated as a label separator; those inputs return
`undefined`. The Bidi Rule and other contextual checks are not applied,
so a mixed Arabic and Latin label may be encoded even when the URL
parser rejects it. Numeric labels are not parsed as IPv4.

A non-string returns `undefined`. ASCII labels are lowercased. A numeric
label such as `"3"` stays `"3"`. Empty labels and a trailing or leading
dot return `undefined`. A label longer than 63 ASCII characters after
encoding, or a domain longer than 253, returns `undefined`.

## Related

- [`toPunycode`](../to-punycode/to-punycode.md) Converts Unicode to punycode.
