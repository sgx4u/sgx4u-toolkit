# `isCreditCard`

Reports whether `value` is a payment-card number.

## Import

```ts
import { isCreditCard } from "@sgx4u/string";
```

## Signature

```ts
function isCreditCard(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isCreditCard("value");
// false
```

## Edge cases

A non-string returns `false`.

## Related

- [`formatCreditCardNumber`](../format-credit-card-number/format-credit-card-number.md) Groups the digits into fours.
- [`maskCreditCard`](../mask-credit-card/mask-credit-card.md) Hides all but the last digits of a card number.
- [`isLuhn`](../is-luhn/is-luhn.md) Checks the Luhn digit.

