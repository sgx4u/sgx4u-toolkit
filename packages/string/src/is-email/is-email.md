# `isEmail`

Reports whether `value` is one practical email address.

## Import

```ts
import { isEmail } from "@sgx4u/string";
```

## Signature

```ts
function isEmail(value: unknown): boolean;
function isEmail(options: IsEmailOptionsType): boolean;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `allowDisplayName`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** When `true`, `Name <user@example.com>` is accepted. The address inside the angles uses the same rules as a bare address.

### `requireTopLevelDomain`

- **Type:** `boolean`
- **Required:** no
- **Default:** true
- **Meaning:** When `true`, the domain must contain a dot and a top-level label of at least two letters.

### `allowIPDomain`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** When `true`, a domain of `[IPv4]` or `[IPv6]` is accepted.

### `allowUTF8LocalPart`

- **Type:** `boolean`
- **Required:** no
- **Default:** true
- **Meaning:** When `true`, Unicode letters and numbers are allowed in the local part. The domain stays ASCII. Set this to `false` for an ASCII local part.

## Examples

```ts
isEmail("user@example.com");
// true
```

## Edge cases

`user@localhost` is rejected until `requireTopLevelDomain` is false. Throws `TypeError` when an option is present and has the wrong type.

## Related

- [`extractEmails`](../extract-emails/extract-emails.md) Finds addresses inside a larger string.
- [`maskEmail`](../mask-email/mask-email.md) Hides part of an address.
