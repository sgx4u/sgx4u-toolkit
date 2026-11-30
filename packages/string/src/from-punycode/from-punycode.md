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

A non-string returns `undefined`. ASCII labels are lowercased. A numeric
label such as `"3"` stays `"3"`. Empty labels and a trailing or leading
dot return `undefined`.

## Related

- [`toPunycode`](../to-punycode/to-punycode.md) Converts Unicode to punycode.
