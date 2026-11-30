# `extractEmails`

Finds email addresses in `value`.

## Import

```ts
import { extractEmails } from "@sgx4u/string";
```

## Signature

```ts
function extractEmails(value: unknown): string[] | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
extractEmails("a@b.co");
// ["a@b.co"]
```

## Edge cases

An empty result is `[]`, not `undefined`.

## Related

- [`isEmail`](../is-email/is-email.md) Checks one address.
- [`maskEmail`](../mask-email/mask-email.md) Hides part of an address.

