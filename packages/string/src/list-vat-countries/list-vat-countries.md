# `listVATCountries`

Lists the VAT prefixes `isVAT` knows.

## Import

```ts
import { listVATCountries } from "@sgx4u/string/validators/locale";
```

## Signature

```ts
function listVATCountries(): readonly string[];
```

## Examples

```ts
listVATCountries().includes("DE");
// true
```

## Edge cases

The list is a new array on every call.

## Related

- [`isPostalCode`](../is-postal-code/is-postal-code.md) Checks one postal code.
- [`listPostalCodeCountries`](../list-postal-code-countries/list-postal-code-countries.md) Lists the countries that check knows.
- [`isVAT`](../is-vat/is-vat.md) Checks one VAT number.

