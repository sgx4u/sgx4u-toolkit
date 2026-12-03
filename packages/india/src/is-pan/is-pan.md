# `isPan`

Reports whether `value` is a PAN in the `AAAAA9999A` shape with a known holder type.

## Import

```ts
import { isPan } from "@sgx4u/india";
```

## Signature

```ts
function isPan(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** A candidate PAN. The same shape as `parsePan`.

## Examples

```ts
isPan("ABCPD1234F");
// true

isPan("ABCDD1234F");
// false
```

## Edge cases

`isPan(value)` is `parsePan(value) !== undefined`. The last letter is not a check digit and is not verified. A non-string returns `false`. `isPan` does not throw.

## Related

- [`parsePan`](../parse-pan/parse-pan.md) returns the uppercase PAN and the holder type.
