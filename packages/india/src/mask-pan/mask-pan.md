# `maskPan`

Returns a valid PAN with every character masked except the last four.

## Import

```ts
import { maskPan } from "@sgx4u/india";
```

## Signature

```ts
function maskPan(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** A candidate PAN. The same shape as `parsePan`.

## Examples

```ts
maskPan("ABCPD1234F");
// "XXXXXX234F"

maskPan("ABCDD1234F");
// undefined
```

## Edge cases

The result is `XXXXXX` plus the last four characters of the uppercase PAN. For `ABCPD1234F` those characters are `234F`. The holder letter is hidden. An invalid PAN, including an unknown fourth character or a non-string, returns `undefined`. `maskPan` does not throw.

## Related

- [`parsePan`](../parse-pan/parse-pan.md) returns the unmasked PAN.
- [`maskAadhaar`](../mask-aadhaar/mask-aadhaar.md) masks an Aadhaar number as `XXXX XXXX` and the last four digits.
