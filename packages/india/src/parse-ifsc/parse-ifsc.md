# `parseIfsc`

Reads an IFSC into its bank code and branch code.

## Import

```ts
import { parseIfsc } from "@sgx4u/india";
```

## Signature

```ts
function parseIfsc(value: unknown): ParsedIfscType | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** A candidate IFSC. Eleven characters: four letters, the digit `0`, and six letters or digits. The shape is the one described by the Reserve Bank of India (https://www.rbi.org.in/Scripts/FAQView.aspx?Id=60).

## Examples

```ts
parseIfsc("abcd0123456");
// { ifsc: "ABCD0123456", bankCode: "ABCD", branchCode: "123456" }

parseIfsc("ABCDO123456");
// undefined
```

## Edge cases

The value is trimmed and uppercased. Only ASCII letters match, so a letter that Unicode uppercases to an ASCII one, such as the long s `ſ` or the dotless i `ı`, is rejected and not folded. The fifth character must be the digit `0`, not the letter `O`. `bankCode` is the first four letters. `branchCode` is the last six characters and does not include that `0`. There is no branch directory in this package, so a well-shaped code is accepted even when the branch is not a real office. A non-string returns `undefined`. `parseIfsc` does not throw.

## Related

- [`isIfsc`](../is-ifsc/is-ifsc.md) reports whether this function would return a value.
