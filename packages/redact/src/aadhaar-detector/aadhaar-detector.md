# `aadhaarDetector`

Finds Aadhaar numbers and confirms each with `isAadhaar` from `@sgx4u/india` (Verhoeff check digit).

## Import

```ts
import { aadhaarDetector } from "@sgx4u/redact";
```

## Signature

```ts
const aadhaarDetector: RedactionDetectorType;
```

## Parameters

### `text`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text `find(text)` scans. Pass the detector to `redact` in `detectors` instead of calling `find` yourself.

## Examples

```ts
// 2341 2341 2346 has a valid Verhoeff check digit.
redact({ text: "Aadhaar 2341 2341 2346", detectors: [aadhaarDetector] }).text;
// "Aadhaar <IN_AADHAAR_1>"

redact({ text: "2341 2341 2346", detectors: [aadhaarDetector], style: "mask" })
    .text;
// "XXXX XXXX 2346"
```

## Edge cases

The entity type is `IN_AADHAAR`. Twelve digits starting 2 to 9 match when written together or as 4-4-4 with one kind of separator, spaces or hyphens. Mixed separators, a longer digit run, and a wrong check digit are not matched. With `style: "mask"` the hint is `maskAadhaar`'s UIDAI form.

## Related

- [`creditCardDetector`](../credit-card-detector/credit-card-detector.md) matches longer card numbers.
