# `isIFSC`

Reports whether `value` is an 11-character IFSC.

## Import

```ts
import { isIFSC } from "@sgx4u/india";
```

## Signature

```ts
function isIFSC(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** A candidate IFSC. The same shape as `parseIFSC`.

## Examples

```ts
isIFSC("ABCD0123456");
// true

isIFSC("ABCDO123456");
// false
```

## Edge cases

`isIFSC(value)` is `parseIFSC(value) !== undefined`. A non-string returns `false`. `isIFSC` does not throw.

## Related

- [`parseIFSC`](../parse-ifsc/parse-ifsc.md) returns the bank code and the branch code.
