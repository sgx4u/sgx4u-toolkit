# Phone number detectors

One detector per numbering plan, each with the `PHONE_NUMBER` entity type. `detectors: ["phone"]` uses all of them; importing one constant keeps the rest out of a bundle.

## Import

```ts
import {
    AEPhoneNumberDetector,
    AUPhoneNumberDetector,
    DEPhoneNumberDetector,
    E164PhoneNumberDetector,
    FRPhoneNumberDetector,
    GBPhoneNumberDetector,
    INPhoneNumberDetector,
    NANPPhoneNumberDetector,
    SGPhoneNumberDetector,
} from "@sgx4u/redact";
```

## Signature

```ts
const GBPhoneNumberDetector: RedactionDetectorType;
// The same type for every region.
```

## Parameters

### `text`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text `find(text)` scans. Pass the detector to `redact` in `detectors` instead of calling `find` yourself.

## Examples

```ts
redact({
    text: "Call 020 7946 0958 or (202) 555-0143.",
    detectors: [GBPhoneNumberDetector, NANPPhoneNumberDetector],
}).text;
// "Call <PHONE_NUMBER_1> or <PHONE_NUMBER_2>."
```

## Edge cases

The regions are Presidio's default phone regions plus the largest Indian-diaspora markets. Each pattern follows its regulator's numbering plan:

- `E164PhoneNumberDetector`: compact international numbers such as `+442079460958`, confirmed with `isE164` from `@sgx4u/string`. The `+` is required in text.
- `INPhoneNumberDetector`: Indian mobile numbers (TRAI National Numbering Plan), ten digits starting 6 to 9 with an optional `+91` or trunk `0`, written together or as 5-5, confirmed with `isIndianMobileNumber` from `@sgx4u/india`.
- `NANPPhoneNumberDetector`: formatted North American numbers (NANPA): `NXX` area code and exchange, neither an `N11` service code. A bare run of ten digits is not matched.
- `GBPhoneNumberDetector`: Ofcom National Telephone Numbering Plan, ten digits after the trunk `0` starting 1, 2, 3, 5, 7, 8, or 9, or nine for some `01` and `08` numbers.
- `DEPhoneNumberDetector`: Bundesnetzagentur numbering plan, seven to eleven digits after the trunk `0`, ten or eleven for mobiles starting 15, 16, or 17. A `/` may separate the area code.
- `FRPhoneNumberDetector`: ARCEP national numbering plan, nine digits after the trunk `0` written in pairs.
- `AUPhoneNumberDetector`: ACMA Telecommunications Numbering Plan, nine digits after the trunk `0`, starting 2, 3, 7, 8, or 4 for mobiles.
- `SGPhoneNumberDetector`: IMDA National Numbering Plan, eight digits starting 3, 6, 8, or 9, with `+65` or written 4-4. A bare run of eight digits is not matched.
- `AEPhoneNumberDetector`: TDRA numbering plan, mobile `05X` or landline area codes 2, 3, 4, 6, 7, 9, with seven more digits.

Every region except SG and E.164 accepts its national form with the trunk `0` and its international form with the country code; GB, DE, and AU also accept `+44 (0)20 ...` and an area code in parentheses. A number inside a longer digit run is not matched. Several regions can match the same digits, for example a French and an Australian number both have ten digits; all of them are `PHONE_NUMBER`, so it does not matter which one wins.

## Related

- [`redact`](../redact/redact.md) resolves overlapping phone matches.
