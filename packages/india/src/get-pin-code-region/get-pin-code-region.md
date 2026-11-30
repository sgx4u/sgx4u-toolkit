# `getPINCodeRegion`

Reads the India Post region and postal circle of a PIN code.

## Import

```ts
import { getPINCodeRegion } from "@sgx4u/india";
```

## Signature

```ts
function getPINCodeRegion(value: unknown): PINCodeRegionType | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** A candidate PIN. The same shapes as `isPINCode`.

## Examples

```ts
getPINCodeRegion("110001");
// { region: "Northern", circle: "Delhi" }

getPINCodeRegion("100000");
// { region: "Northern", circle: undefined }

getPINCodeRegion("070001");
// undefined
```

## Edge cases

An invalid PIN returns `undefined`. The region comes from the first digit: `1` and `2` Northern, `3` and `4` Western, `5` and `6` Southern, `7` and `8` Eastern, and `9` Army Postal Service. The circle comes from the first two digits.

The circle names are the two-digit table on India Post's PIN page, https://uat.indiapost.gov.in/MBE/Pages/Content/Pincode.aspx, checked 30 Nov 2026, with the same series described by https://github.com/IndiaPost/pin. `11` is Delhi. `90` to `99` are Army Postal Service. The page still says Uttaranchal, Orissa, and Jammu & Kashmir, and those are the circle names returned here. A two-digit prefix the page does not list, such as `10`, `29`, `35`, `54`, `55`, `65`, `66`, or `86` to `89`, returns a region and `circle: undefined`.

The table does not split later boundaries that need a third digit. Telangana stays inside `50` to `53` (Andhra Pradesh on the page). Goa stays inside `40` to `44` (Maharashtra). Chandigarh stays inside `14` to `16` (Punjab). The North Eastern states other than Assam stay inside `79`. There is no per-office or district data.

`getPINCodeRegion` does not throw.

## Related

- [`isPINCode`](../is-pin-code/is-pin-code.md) is the check that runs before the region is read.
