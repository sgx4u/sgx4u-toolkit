---
"@sgx4u/india": minor
---

Summary: First release of @sgx4u/india, for validating and parsing Indian identifiers.

Added: `isAadhaar` reports whether a value is a 12-digit Aadhaar number with a valid Verhoeff check digit. Grouped `4-4-4` input is accepted. `maskAadhaar` returns the UIDAI form `XXXX XXXX` plus the last four digits, or `undefined` when the number is invalid.

Added: `isPan` reports whether a value is a PAN with a known holder type. `parsePan` returns the uppercase PAN, the holder type, and the holder code. The last letter is not a check digit. `maskPan` returns `XXXXXX` plus the last four characters, or `undefined` when the PAN is invalid.

Added: `isGstin` reports whether a value is a regular 15-character GSTIN. `parseGstin` returns the state code, state name, PAN, entity number, and check character. Legacy state code `25` and canonical `26` both name Dadra and Nagar Haveli and Daman and Diu. Codes `96` and `99` are rejected.

Added: `isIfsc` reports whether a value is an 11-character IFSC. `parseIfsc` returns the uppercase IFSC, the four-letter bank code, and the six-character branch code.

Added: `isUpiId` reports whether a value has a lenient UPI ID shape. It does not claim to match an NPCI specification and does not check that the ID exists.

Added: `isPinCode` reports whether a value is a six-digit Indian PIN, using `isPostalCode` for India after an optional `NNN NNN` space is removed. `getPinCodeRegion` returns the India Post region and, when the first two digits are in the circle table, the postal circle.

Added: `isIndianMobileNumber` reports whether a value is an Indian mobile number. `normalizeIndianMobileNumber` returns `+91` and ten digits.

Fixed: `isPan`, `parsePan`, `maskPan`, `isGstin`, `parseGstin`, `isIfsc`, `parseIfsc`, `PanSchema`, `GstinSchema`, and `IfscSchema` match ASCII letters only. A letter that Unicode uppercases to an ASCII one, such as the long s `ſ` or the dotless i `ı`, was folded to `S` or `I` and accepted, so `isIfsc("ıCIC0000001")` was `true`. It is now `false`.

Added: `aadhaarSchema`, `PanSchema`, `GstinSchema`, `IfscSchema`, `UpiIdSchema`, `PinCodeSchema`, and `indianMobileNumberSchema` on `@sgx4u/india/schema` are Standard Schema v1 validators. `validate` returns the normalized string or one issue.

Changed: `isPan`, `parsePan`, `maskPan`, `isGstin`, `parseGstin`, `isIfsc`, `parseIfsc`, `isUpiId`, `isPinCode`, `getPinCodeRegion`, `PanSchema`, `GstinSchema`, `IfscSchema`, `UpiIdSchema`, `PinCodeSchema`, and the related types now write abbreviations as ordinary words. Parsed fields are `pan`, `gstin`, and `ifsc`.
