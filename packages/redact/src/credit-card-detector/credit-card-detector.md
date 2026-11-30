# `creditCardDetector`

Finds payment card numbers and confirms each with `isCreditCard` from `@sgx4u/string` (Luhn check and issuer lengths).

## Import

```ts
import { creditCardDetector } from "@sgx4u/redact";
```

## Signature

```ts
const creditCardDetector: RedactionDetectorType;
```

## Parameters

### `text`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text `find(text)` scans. Pass the detector to `redact` in `detectors` instead of calling `find` yourself.

## Examples

```ts
redact({ text: "Card 4111 1111 1111 1111", detectors: [creditCardDetector] })
    .text;
// "Card <CREDIT_CARD_1>"

redact({
    text: "4111-1111-1111-1111",
    detectors: [creditCardDetector],
    style: "mask",
}).text;
// "****-****-****-1111"
```

## Edge cases

The entity type is `CREDIT_CARD`. A match is 13 to 19 digits with at most one space or hyphen between digits. Digits that continue into a longer number are not matched in part. A number that fails the Luhn check or its issuer's length is not redacted. With `style: "mask"` the hint is `maskCreditCard`'s: separators and the last four digits stay.

## Related

- [`aadhaarDetector`](../aadhaar-detector/aadhaar-detector.md) matches 12-digit Aadhaar numbers.
