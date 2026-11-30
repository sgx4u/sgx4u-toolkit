# `emailDetector`

Finds email addresses and confirms each with `isEmail` from `@sgx4u/string`.

## Import

```ts
import { emailDetector } from "@sgx4u/redact";
```

## Signature

```ts
const emailDetector: RedactionDetectorType;
```

## Parameters

### `text`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text `find(text)` scans. Pass the detector to `redact` in `detectors` instead of calling `find` yourself.

## Examples

```ts
redact({ text: "Mail jane@example.com.", detectors: [emailDetector] }).text;
// "Mail <EMAIL_ADDRESS_1>."

redact({ text: "jane@example.com", detectors: [emailDetector], style: "mask" })
    .text;
// "j***@example.com"
```

## Edge cases

The entity type is `EMAIL_ADDRESS`. The local part is ASCII, up to 64 characters, and the domain needs a top-level domain, so `jane@localhost` is not matched. A sentence dot after the address is left out. A display name such as `Jane <jane@example.com>` matches only the address. With `style: "mask"` the hint is `maskEmail`'s: the first character and the domain stay.

## Related

- [`UPIIDDetector`](../upi-id-detector/upi-id-detector.md) matches `name@handle` without a dot in the handle.
