# `isStrongPassword`

Reports whether `value` meets a password policy.

## Import

```ts
import { isStrongPassword } from "@sgx4u/string";
```

## Signature

```ts
function isStrongPassword(value: unknown): boolean;
function isStrongPassword(options: IsStrongPasswordOptionsType): boolean;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `minimumLength`

- **Type:** `number`
- **Required:** no
- **Default:** 8
- **Meaning:** Minimum number of Unicode code points.

### `requireLowercase`

- **Type:** `boolean`
- **Required:** no
- **Default:** true
- **Meaning:** When `true`, a lowercase letter is required.

### `requireUppercase`

- **Type:** `boolean`
- **Required:** no
- **Default:** true
- **Meaning:** When `true`, an uppercase letter is required.

### `requireNumber`

- **Type:** `boolean`
- **Required:** no
- **Default:** true
- **Meaning:** When `true`, a decimal number is required.

### `requireSymbol`

- **Type:** `boolean`
- **Required:** no
- **Default:** true
- **Meaning:** When `true`, a character that is not a letter, number, or whitespace is required.

## Examples

```ts
isStrongPassword("value");
// false
```

## Edge cases

A non-string returns `false`. Throws `TypeError` when an option has the wrong type. Throws `RangeError` when `minimumLength` is less than 1 or is not an integer.
