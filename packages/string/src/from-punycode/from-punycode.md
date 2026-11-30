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
fromPunycode("hi");
// "hi"
```

## Edge cases

A non-string returns `undefined`.

## Related

- [`toPunycode`](../to-punycode/to-punycode.md) Converts Unicode to punycode.

