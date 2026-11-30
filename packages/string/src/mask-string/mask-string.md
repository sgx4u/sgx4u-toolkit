# `maskString`

Replaces the middle of `value` with a mask character.

## Import

```ts
import { maskString } from "@sgx4u/string";
```

## Signature

```ts
function maskString(value: string): string;
function maskString(options: MaskStringOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to mask.

### `maskCharacter`

- **Type:** `string`
- **Required:** no
- **Default:** `"*"`
- **Meaning:** The mask text. The first grapheme is written once per masked unit. An empty string is rejected.

### `unmaskedStartLength`

- **Type:** `number`
- **Required:** no
- **Default:** 0
- **Meaning:** Units left visible at the start.

### `unmaskedEndLength`

- **Type:** `number`
- **Required:** no
- **Default:** 0
- **Meaning:** Units left visible at the end.

### `unit`

- **Type:** `StringUnitType`
- **Required:** no
- **Default:** `"grapheme"`
- **Meaning:** The unit that `unmaskedStartLength` and `unmaskedEndLength` count.

## Examples

```ts
maskString({ value: "secret", unmaskedStartLength: 1, unmaskedEndLength: 1 });
// "s****t"
```

## Edge cases

An empty mask character throws `RangeError`. An option with the wrong type throws `TypeError`. A negative or non-integer length, or an unknown `unit`, also throws `RangeError`.

## Related

- [`maskEmail`](../mask-email/mask-email.md) Hides part of an address.
- [`maskCreditCard`](../mask-credit-card/mask-credit-card.md) Hides all but the last digits of a card number.
