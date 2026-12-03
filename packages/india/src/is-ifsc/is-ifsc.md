# `isIfsc`

Reports whether `value` is an 11-character IFSC.

## Import

```ts
import { isIfsc } from "@sgx4u/india";
```

## Signature

```ts
function isIfsc(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** A candidate IFSC. The same shape as `parseIfsc`.

## Examples

```ts
isIfsc("ABCD0123456");
// true

isIfsc("ABCDO123456");
// false
```

## Edge cases

`isIfsc(value)` is `parseIfsc(value) !== undefined`. A non-string returns `false`. `isIfsc` does not throw.

## Related

- [`parseIfsc`](../parse-ifsc/parse-ifsc.md) returns the bank code and the branch code.
