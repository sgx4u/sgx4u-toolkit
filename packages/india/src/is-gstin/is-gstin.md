# `isGSTIN`

Reports whether `value` is a 15-character GSTIN with a valid PAN and check character.

## Import

```ts
import { isGSTIN } from "@sgx4u/india";
```

## Signature

```ts
function isGSTIN(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** A candidate GSTIN. The same regular shape as `parseGSTIN`.

## Examples

```ts
isGSTIN("27ABCPD1234F1ZC");
// true

isGSTIN("99ABCPD1234F1ZC");
// false
```

## Edge cases

`isGSTIN(value)` is `parseGSTIN(value) !== undefined`. Codes `28`, `96`, and `99` return `false`. A UIN or non-resident number that is not the regular shape returns `false`. A TDS or TCS number that matches the regular shape returns `true`, because that shape has no separate marker for them. A non-string returns `false`. `isGSTIN` does not throw.

## Related

- [`parseGSTIN`](../parse-gstin/parse-gstin.md) returns the state, PAN, entity number, and check character, and cites the state-code sources.
