# `formatOctal`

Formats an integer as octal. `prefix` defaults to `true`.

## Import

```ts
import { formatOctal } from "@sgx4u/number";
```

## Signature

```ts
function formatOctal(
    formatOctalArguments: FormatOctalArgumentsType,
): string | undefined;
```

## Parameters

### `value`

- **Type:** `number | bigint`
- **Required:** yes
- **Default:**
- **Meaning:** The integer to write as octal.

### `prefix`

- **Type:** `boolean`
- **Required:** no
- **Default:** `true`
- **Meaning:** Whether to start the text with `0o`.

### `minimumDigits`

- **Type:** `number`
- **Required:** no
- **Default:** `1`
- **Meaning:** Minimum number of digits. Shorter results are padded on the left.

## Examples

```ts
formatOctal({ value: 8 });
// "0o10"
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`parseOctal`](../parse-octal/parse-octal.md) Parses an octal integer, with an optional `0o` prefix.
