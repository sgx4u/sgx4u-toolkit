# `isPAN`

Reports whether `value` is a PAN in the `AAAAA9999A` shape with a known holder type.

## Import

```ts
import { isPAN } from "@sgx4u/india";
```

## Signature

```ts
function isPAN(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** A candidate PAN. The same shape as `parsePAN`.

## Examples

```ts
isPAN("ABCPD1234F");
// true

isPAN("ABCDD1234F");
// false
```

## Edge cases

`isPAN(value)` is `parsePAN(value) !== undefined`. The last letter is not a check digit and is not verified. A non-string returns `false`. `isPAN` does not throw.

## Related

- [`parsePAN`](../parse-pan/parse-pan.md) returns the uppercase PAN and the holder type.
