# `formatHexadecimal`

Formats an integer as hexadecimal. `prefix` defaults to `true` and `uppercase` defaults to `false`.

## Import

```ts
import { formatHexadecimal } from "@sgx4u/number";
```

## Signature

```ts
function formatHexadecimal(
    formatHexadecimalArguments: FormatHexadecimalArgumentsType,
): string | undefined;
```

## Parameters

### `value`

- **Type:** `number | bigint`
- **Required:** yes
- **Default:**
- **Meaning:** The integer to write as hexadecimal.

### `prefix`

- **Type:** `boolean`
- **Required:** no
- **Default:** `true`
- **Meaning:** Whether to start the text with `0x`.

### `minimumDigits`

- **Type:** `number`
- **Required:** no
- **Default:** `1`
- **Meaning:** Minimum number of digits. Shorter results are padded on the left.

### `uppercase`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** Whether letter digits are uppercase.

## Examples

```ts
formatHexadecimal({ value: 255 });
// "0xff"
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`parseHexadecimal`](../parse-hexadecimal/parse-hexadecimal.md) Parses a hexadecimal integer, with an optional `0x` prefix.
