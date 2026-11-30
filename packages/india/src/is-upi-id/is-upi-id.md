# `isUPIID`

Reports whether `value` has the lenient, low-confidence shape of a UPI ID.

## Import

```ts
import { isUPIID } from "@sgx4u/india";
```

## Signature

```ts
function isUPIID(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** A candidate UPI ID. One `@`, then a handle.

## Examples

```ts
isUPIID("sample.user@oksbi");
// true

isUPIID("user@gmail.com");
// false
```

## Edge cases

This is a shape check only. Research on 30 Nov 2026 found no NPCI-published grammar, so this function does not claim to match an NPCI specification and does not check that the ID exists. The local part is 2 to 256 characters from letters, digits, `.`, `-`, and `_`. The handle is 2 to 64 letters and cannot contain a dot, so an email address is not a UPI ID. Exactly one `@` is required. The value is trimmed. Letter case is left as written. A non-string returns `false`. `isUPIID` does not throw.

## Related

- [`UPIIDSchema`](../upi-id-schema/upi-id-schema.md) returns the trimmed ID when this shape matches.
