# `isLuhn`

Reports whether `value` passes the Luhn check.

## Import

```ts
import { isLuhn } from "@sgx4u/string";
```

## Signature

```ts
function isLuhn(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isLuhn("value");
// false
```

## Edge cases

A non-string returns `false`.

## Related

- [`isCreditCard`](../is-credit-card/is-credit-card.md) Checks a payment-card number.
- [`formatCreditCardNumber`](../format-credit-card-number/format-credit-card-number.md) Groups the digits into fours.
- [`maskCreditCard`](../mask-credit-card/mask-credit-card.md) Hides all but the last digits of a card number.

