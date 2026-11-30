# `listPostalCodeCountries`

Lists the countries `isPostalCode` knows.

## Import

```ts
import { listPostalCodeCountries } from "@sgx4u/string/validators/locale";
```

## Signature

```ts
function listPostalCodeCountries(): readonly string[];
```

## Examples

```ts
listPostalCodeCountries().includes("IN");
// true
```

## Edge cases

The list is a new array on every call.

## Related

- [`isPostalCode`](../is-postal-code/is-postal-code.md) Checks one postal code.
- [`isVAT`](../is-vat/is-vat.md) Checks one VAT number.
- [`listVATCountries`](../list-vat-countries/list-vat-countries.md) Lists the VAT prefixes that check knows.

