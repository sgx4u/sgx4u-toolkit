# `maskCreditCard`

Masks the digits of a card number and keeps separators in place.

## Import

```ts
import { maskCreditCard } from "@sgx4u/string";
```

## Signature

```ts
function maskCreditCard(value: string): string | undefined;
function maskCreditCard(options: MaskCreditCardOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** A card number that may contain spaces or hyphens.

### `maskCharacter`

- **Type:** `string`
- **Required:** no
- **Default:** `"*"`
- **Meaning:** The mask text. The first grapheme replaces each masked digit. An empty string is rejected.

### `unmaskedEndLength`

- **Type:** `number`
- **Required:** no
- **Default:** 4
- **Meaning:** Digits left visible at the end. When the value has fewer digits than this length, every digit stays visible.

## Examples

```ts
maskCreditCard("4242 4242 4242 4242");
// "**** **** **** 4242"
```

## Edge cases

A string with no digits returns `undefined`. An option with the wrong type throws `TypeError`. A negative or non-integer `unmaskedEndLength`, or an empty `maskCharacter`, throws `RangeError`.

## Related

- [`maskString`](../mask-string/mask-string.md) Hides the middle of any string.
- [`maskEmail`](../mask-email/mask-email.md) Hides part of an address.
- [`isCreditCard`](../is-credit-card/is-credit-card.md) Checks a payment-card number.
- [`formatCreditCardNumber`](../format-credit-card-number/format-credit-card-number.md) Groups the digits into fours.
- [`isLuhn`](../is-luhn/is-luhn.md) Checks the Luhn digit.
