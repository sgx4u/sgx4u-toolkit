# `formatBinary`

Formats an integer as binary. `prefix` defaults to `true`.

## Import

```ts
import { formatBinary } from "@sgx4u/number";
```

## Signature

```ts
function formatBinary(
    formatBinaryArguments: FormatBinaryArgumentsType,
): string | undefined;
```

## Parameters

### `value`

- **Type:** `number | bigint`
- **Required:** yes
- **Default:**
- **Meaning:** The integer to write as binary.

### `prefix`

- **Type:** `boolean`
- **Required:** no
- **Default:** `true`
- **Meaning:** Whether to start the text with `0b`.

### `minimumDigits`

- **Type:** `number`
- **Required:** no
- **Default:** `1`
- **Meaning:** Minimum number of digits. Shorter results are padded on the left.

## Examples

```ts
formatBinary({ value: 5 });
// "0b101"
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`parseBinary`](../parse-binary/parse-binary.md) Parses a binary integer, with an optional `0b` prefix.
- [`toBase`](../to-base/to-base.md) Converts an integer to digits in a base from 2 to 36.
