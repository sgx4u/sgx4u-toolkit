---
"@sgx4u/india": minor
---

Summary: First release of @sgx4u/india, for validating and parsing Indian identifiers.

Added: `isAadhaar` reports whether a value is a 12-digit Aadhaar number with a valid Verhoeff check digit. Grouped `4-4-4` input is accepted. `maskAadhaar` returns the UIDAI form `XXXX XXXX` plus the last four digits, or `undefined` when the number is invalid.

Added: `isPAN` reports whether a value is a PAN with a known holder type. `parsePAN` returns the uppercase PAN, the holder type, and the holder code. The last letter is not a check digit. `maskPAN` returns `XXXXXX` plus the last four characters, or `undefined` when the PAN is invalid.

Added: `isGSTIN` reports whether a value is a regular 15-character GSTIN. `parseGSTIN` returns the state code, state name, PAN, entity number, and check character. Legacy state code `25` and canonical `26` both name Dadra and Nagar Haveli and Daman and Diu. Codes `96` and `99` are rejected.

Added: `isIFSC` reports whether a value is an 11-character IFSC. `parseIFSC` returns the uppercase IFSC, the four-letter bank code, and the six-character branch code.

Added: `isUPIID` reports whether a value has a lenient UPI ID shape. It does not claim to match an NPCI specification and does not check that the ID exists.

Added: `isPINCode` reports whether a value is a six-digit Indian PIN, using `isPostalCode` for India after an optional `NNN NNN` space is removed. `getPINCodeRegion` returns the India Post region and, when the first two digits are in the circle table, the postal circle.

Added: `isIndianMobileNumber` reports whether a value is an Indian mobile number. `normalizeIndianMobileNumber` returns `+91` and ten digits.

Fixed: `isPAN`, `parsePAN`, `maskPAN`, `isGSTIN`, `parseGSTIN`, `isIFSC`, `parseIFSC`, `PANSchema`, `GSTINSchema`, and `IFSCSchema` match ASCII letters only. A letter that Unicode uppercases to an ASCII one, such as the long s `ſ` or the dotless i `ı`, was folded to `S` or `I` and accepted, so `isIFSC("ıCIC0000001")` was `true`. It is now `false`.

Added: `aadhaarSchema`, `PANSchema`, `GSTINSchema`, `IFSCSchema`, `UPIIDSchema`, `PINCodeSchema`, and `indianMobileNumberSchema` on `@sgx4u/india/schema` are Standard Schema v1 validators. `validate` returns the normalized string or one issue.
