# `isIBAN`

Reports whether `value` is an IBAN.

## Import

```ts
import { isIBAN } from "@sgx4u/string";
```

## Signature

```ts
function isIBAN(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isIBAN("value");
// false
```

## Edge cases

A non-string returns `false`.

## Related

- [`formatIBAN`](../format-iban/format-iban.md) Groups an IBAN into fours.

