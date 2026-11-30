# `maskEmail`

Masks the local part of an email address.

## Import

```ts
import { maskEmail } from "@sgx4u/string";
```

## Signature

```ts
function maskEmail(value: string): string | undefined;
function maskEmail(options: MaskEmailOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `maskCharacter`

- **Type:** `string`
- **Required:** no
- **Default:** `"*"`
- **Meaning:** The mask text. The first grapheme replaces each masked grapheme. An empty string is rejected.

### `unmaskedLocalLength`

- **Type:** `number`
- **Required:** no
- **Default:** 1
- **Meaning:** Graphemes of the local part left visible at the start. When the local part is shorter than this length, the local part is left visible.

### `unmaskedDomain`

- **Type:** `boolean`
- **Required:** no
- **Default:** true
- **Meaning:** When `true`, the domain is copied unchanged. When `false`, each domain grapheme other than `.` is masked. Dots stay so the domain shape remains.

## Examples

```ts
maskEmail("jane@example.com");
// "j***@example.com"
```

## Edge cases

A missing `@` returns `undefined`. An option with the wrong type throws `TypeError`. A negative or non-integer `unmaskedLocalLength`, or an empty `maskCharacter`, throws `RangeError`.

## Related

- [`isEmail`](../is-email/is-email.md) Checks one address.
- [`extractEmails`](../extract-emails/extract-emails.md) Finds addresses inside a larger string.
- [`maskString`](../mask-string/mask-string.md) Hides the middle of any string.
- [`maskCreditCard`](../mask-credit-card/mask-credit-card.md) Hides all but the last digits of a card number.
