# `maskAadhaar`

Returns a valid Aadhaar number in the UIDAI masked form `XXXX XXXX 1234`.

## Import

```ts
import { maskAadhaar } from "@sgx4u/india";
```

## Signature

```ts
function maskAadhaar(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** A candidate Aadhaar number. The same shapes as `isAadhaar` are accepted.

## Examples

```ts
maskAadhaar("2341-2341-2346");
// "XXXX XXXX 2346"

maskAadhaar("234123412347");
// undefined
```

## Edge cases

The last four digits are the only visible characters. Grouped input is masked the same way as a continuous number. An invalid number, including a wrong Verhoeff digit or a non-string, returns `undefined`. The mask is not applied to a value that failed the check. `maskAadhaar` does not throw.

## Related

- [`isAadhaar`](../is-aadhaar/is-aadhaar.md) is the check this mask uses.
- [`maskPAN`](../mask-pan/mask-pan.md) masks a PAN instead, keeping its last four characters.
