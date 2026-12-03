# `isPostalCode`

Reports whether `value` matches the postal-code shape for `country`.

## Import

```ts
import { isPostalCode } from "@sgx4u/string/validators/locale";
```

## Signature

```ts
function isPostalCode(value: unknown): boolean;
function isPostalCode(options: IsPostalCodeOptionsType): boolean;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `country`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** ISO 3166-1 alpha-2 country code. Required. Matching ignores case. An unknown code throws `RangeError`.

## Examples

```ts
isPostalCode({ value: "560001", country: "IN" }); // true
```

## Edge cases

The patterns are practical shapes, not a complete official database. Throws `TypeError` when `country` is present and is not a string. Throws `RangeError` when `country` is missing, empty, or not in the pattern table.

## Related

- [`listPostalCodeCountries`](../list-postal-code-countries/list-postal-code-countries.md) Lists the countries that check knows.
- [`isVAT`](../is-vat/is-vat.md) Checks one VAT number.
- [`listVATCountries`](../list-vat-countries/list-vat-countries.md) Lists the VAT prefixes that check knows.
