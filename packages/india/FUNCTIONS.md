# Function reference

Every export of `@sgx4u/india`. Guides for each function are linked from the [package README](./README.md).

A function that takes one value takes it directly. `is*` returns `false` for a non-string and never throws. `parse*` and the mask and normalize functions return `undefined` for an invalid value and never throw.

Standard Schema validators live on `@sgx4u/india/schema`. They are not part of the root entry.

## Checks and parsing

| Function                                                                                                | Parameters       | Returns                          | Description                                                                             |
| ------------------------------------------------------------------------------------------------------- | ---------------- | -------------------------------- | --------------------------------------------------------------------------------------- |
| [`isAadhaar`](./src/is-aadhaar/is-aadhaar.md)                                                           | `value: unknown` | `boolean`                        | Reports whether `value` is a 12-digit Aadhaar number with a valid Verhoeff check digit. |
| [`maskAadhaar`](./src/mask-aadhaar/mask-aadhaar.md)                                                     | `value: unknown` | `string \| undefined`            | Returns a valid Aadhaar number in the UIDAI masked form `XXXX XXXX 1234`.               |
| [`isPAN`](./src/is-pan/is-pan.md)                                                                       | `value: unknown` | `boolean`                        | Reports whether `value` is a PAN in the `AAAAA9999A` shape with a known holder type.    |
| [`parsePAN`](./src/parse-pan/parse-pan.md)                                                              | `value: unknown` | `ParsedPANType \| undefined`     | Reads a PAN into its uppercase form and holder type.                                    |
| [`maskPAN`](./src/mask-pan/mask-pan.md)                                                                 | `value: unknown` | `string \| undefined`            | Returns a valid PAN with every character masked except the last four.                   |
| [`isGSTIN`](./src/is-gstin/is-gstin.md)                                                                 | `value: unknown` | `boolean`                        | Reports whether `value` is a 15-character GSTIN with a valid PAN and check character.   |
| [`parseGSTIN`](./src/parse-gstin/parse-gstin.md)                                                        | `value: unknown` | `ParsedGSTINType \| undefined`   | Reads a GSTIN into its state, PAN, entity number, and check character.                  |
| [`isIFSC`](./src/is-ifsc/is-ifsc.md)                                                                    | `value: unknown` | `boolean`                        | Reports whether `value` is an 11-character IFSC.                                        |
| [`parseIFSC`](./src/parse-ifsc/parse-ifsc.md)                                                           | `value: unknown` | `ParsedIFSCType \| undefined`    | Reads an IFSC into its bank code and branch code.                                       |
| [`isUPIID`](./src/is-upi-id/is-upi-id.md)                                                               | `value: unknown` | `boolean`                        | Reports whether `value` has the lenient, low-confidence shape of a UPI ID.              |
| [`isPINCode`](./src/is-pin-code/is-pin-code.md)                                                         | `value: unknown` | `boolean`                        | Reports whether `value` is a six-digit Indian PIN code.                                 |
| [`getPINCodeRegion`](./src/get-pin-code-region/get-pin-code-region.md)                                  | `value: unknown` | `PINCodeRegionType \| undefined` | Reads the India Post region and postal circle of a PIN code.                            |
| [`isIndianMobileNumber`](./src/is-indian-mobile-number/is-indian-mobile-number.md)                      | `value: unknown` | `boolean`                        | Reports whether `value` is an Indian mobile number.                                     |
| [`normalizeIndianMobileNumber`](./src/normalize-indian-mobile-number/normalize-indian-mobile-number.md) | `value: unknown` | `string \| undefined`            | Returns an Indian mobile number in the form `+91` and ten digits.                       |

`PANHolderType` is the holder class named by the fourth PAN character.

`PANHolderTypeCode` is `A`, `B`, `C`, `F`, `G`, `H`, `J`, `L`, `P`, or `T`.

`ParsedPANType` is `{ PAN: string; holderType: PANHolderType; holderTypeCode: PANHolderTypeCode }`.

`ParsedGSTINType` is `{ GSTIN: string; stateCode: string; stateName: string | undefined; PAN: string; entityNumber: string; checkCharacter: string }`.

`ParsedIFSCType` is `{ IFSC: string; bankCode: string; branchCode: string }`.

`PINCodeRegionType` is `{ region: string; circle: string | undefined }`.

## `@sgx4u/india/schema`

| Function                                                                                       | Parameters                 | Returns                           | Description                                               |
| ---------------------------------------------------------------------------------------------- | -------------------------- | --------------------------------- | --------------------------------------------------------- |
| [`aadhaarSchema`](./src/aadhaar-schema/aadhaar-schema.md)                                      | `validate(value: unknown)` | `{ value: string } \| { issues }` | Standard Schema v1 validator for an Aadhaar number.       |
| [`PANSchema`](./src/pan-schema/pan-schema.md)                                                  | `validate(value: unknown)` | `{ value: string } \| { issues }` | Standard Schema v1 validator for a PAN.                   |
| [`GSTINSchema`](./src/gstin-schema/gstin-schema.md)                                            | `validate(value: unknown)` | `{ value: string } \| { issues }` | Standard Schema v1 validator for a GSTIN.                 |
| [`IFSCSchema`](./src/ifsc-schema/ifsc-schema.md)                                               | `validate(value: unknown)` | `{ value: string } \| { issues }` | Standard Schema v1 validator for an IFSC.                 |
| [`UPIIDSchema`](./src/upi-id-schema/upi-id-schema.md)                                          | `validate(value: unknown)` | `{ value: string } \| { issues }` | Standard Schema v1 validator for a UPI ID.                |
| [`PINCodeSchema`](./src/pin-code-schema/pin-code-schema.md)                                    | `validate(value: unknown)` | `{ value: string } \| { issues }` | Standard Schema v1 validator for an Indian PIN code.      |
| [`indianMobileNumberSchema`](./src/indian-mobile-number-schema/indian-mobile-number-schema.md) | `validate(value: unknown)` | `{ value: string } \| { issues }` | Standard Schema v1 validator for an Indian mobile number. |

`StandardSchemaV1` is the copied Standard Schema v1 interface. `validate` is synchronous and returns `{ value }` with the normalized string, or `{ issues: [{ message }] }`.
