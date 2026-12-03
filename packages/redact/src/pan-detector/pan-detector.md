# `PanDetector`

Finds uppercase PANs and confirms each with `isPan` from `@sgx4u/india` (known holder type).

## Import

```ts
import { PanDetector } from "@sgx4u/redact";
```

## Signature

```ts
const PanDetector: RedactionDetectorType;
```

## Parameters

### `text`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text `find(text)` scans. Pass the detector to `redact` in `detectors` instead of calling `find` yourself.

## Examples

```ts
redact({ text: "PAN ABCPD1234F", detectors: [PanDetector] }).text;
// "PAN <IN_PAN_1>"

redact({ text: "ABCPD1234F", detectors: [PanDetector], style: "mask" }).text;
// "XXXXXX234F"
```

## Edge cases

The entity type is `IN_PAN`. Only uppercase PANs match: `isPan` accepts lowercase, but a lowercase word such as `hello1234w` in running text is more often not a PAN. The fourth letter must be a known holder type, so `ABCDD1234F` is not matched. PAN has no public check digit. With `style: "mask"` the hint is `maskPan`'s.

## Related

- [`aadhaarDetector`](../aadhaar-detector/aadhaar-detector.md) matches the other Indian ID in scope.
