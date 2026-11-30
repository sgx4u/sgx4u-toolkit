# `formatIBAN`

Groups the letters and digits in `value` into fours.

## Import

```ts
import { formatIBAN } from "@sgx4u/string";
```

## Signature

```ts
function formatIBAN(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
formatIBAN("GB82WEST12345698765432");
// "GB82 WEST 1234 5698 7654 32"
```

## Edge cases

Spaces already in the input are removed first.

## Related

- [`isIBAN`](../is-iban/is-iban.md) Checks an IBAN.

