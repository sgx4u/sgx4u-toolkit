# `parseOctal`

Parses an octal integer, with an optional `0o` prefix.

## Import

```ts
import { parseOctal } from "@sgx4u/number";
```

## Signature

```ts
function parseOctal(value: string): number | bigint | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read.

## Examples

```ts
parseOctal("0o10");
// 8
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`formatOctal`](../format-octal/format-octal.md) Formats an integer as octal.
