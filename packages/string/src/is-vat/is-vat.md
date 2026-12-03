# `isVAT`

Reports whether `value` is a VAT number for a known prefix.

## Import

```ts
import { isVAT } from "@sgx4u/string/validators/locale";
```

## Signature

```ts
function isVAT(value: unknown): boolean;
function isVAT(options: IsVATOptionsType): boolean;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The VAT number, with or without the prefix when `country` is set.

### `country`

- **Type:** `string`
- **Required:** no
- **Default:**
- **Meaning:** Expected prefix. When omitted, the prefix is the first two letters of `value`. An unknown code throws `RangeError`.

## Examples

```ts
isVAT("DE123456789");
// true
```

## Edge cases

An unknown explicit country throws `RangeError`. A prefix that is not a known VAT country returns `false`. Throws `TypeError` when `country` is present and is not a string.

## Related

- [`isPostalCode`](../is-postal-code/is-postal-code.md) Checks one postal code.
- [`listPostalCodeCountries`](../list-postal-code-countries/list-postal-code-countries.md) Lists the countries that check knows.
- [`listVATCountries`](../list-vat-countries/list-vat-countries.md) Lists the VAT prefixes that check knows.
