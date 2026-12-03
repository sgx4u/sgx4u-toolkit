# `UpiIdDetector`

Finds UPI IDs such as `name@okaxis` and confirms each with `isUPIID` from `@sgx4u/india`.

## Import

```ts
import { UpiIdDetector } from "@sgx4u/redact";
```

## Signature

```ts
const UpiIdDetector: RedactionDetectorType;
```

## Parameters

### `text`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text `find(text)` scans. Pass the detector to `redact` in `detectors` instead of calling `find` yourself.

## Examples

```ts
redact({ text: "Pay jane.doe@okaxis.", detectors: [UpiIdDetector] }).text;
// "Pay <IN_UPI_ID_1>."
```

## Edge cases

The entity type is `IN_UPI_ID`. The shape is lenient, so any `name@word` without a dot in the handle matches, for example `user@localhost`. An email address is not a UPI ID because its domain has a dot; with both detectors on, the longer email match wins.

## Related

- [`emailDetector`](../email-detector/email-detector.md) matches addresses with a domain.
