# `formatCreditCardNumber`

Groups the digits in `value` into fours.

## Import

```ts
import { formatCreditCardNumber } from "@sgx4u/string";
```

## Signature

```ts
function formatCreditCardNumber(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
formatCreditCardNumber("4242424242424242");
// "4242 4242 4242 4242"
```

## Edge cases

No digits returns `undefined`.

## Related

- [`isCreditCard`](../is-credit-card/is-credit-card.md) Checks a payment-card number.
- [`maskCreditCard`](../mask-credit-card/mask-credit-card.md) Hides all but the last digits of a card number.
- [`isLuhn`](../is-luhn/is-luhn.md) Checks the Luhn digit.

