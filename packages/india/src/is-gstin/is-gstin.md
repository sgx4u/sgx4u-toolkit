# `isGstin`

Reports whether `value` is a 15-character GSTIN with a valid PAN and check character.

## Import

```ts
import { isGstin } from "@sgx4u/india";
```

## Signature

```ts
function isGstin(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** A candidate GSTIN. The same regular shape as `parseGstin`.

## Examples

```ts
isGstin("27ABCPD1234F1ZC");
// true

isGstin("99ABCPD1234F1ZC");
// false
```

## Edge cases

`isGstin(value)` is `parseGstin(value) !== undefined`. Codes `28`, `96`, and `99` return `false`. A UIN or non-resident number that is not the regular shape returns `false`. A TDS or TCS number that matches the regular shape returns `true`, because that shape has no separate marker for them. A non-string returns `false`. `isGstin` does not throw.

## Related

- [`parseGstin`](../parse-gstin/parse-gstin.md) returns the state, PAN, entity number, and check character, and cites the state-code sources.
