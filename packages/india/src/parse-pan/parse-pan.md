# `parsePan`

Reads a PAN into its uppercase form and holder type.

## Import

```ts
import { parsePan } from "@sgx4u/india";
```

## Signature

```ts
function parsePan(value: unknown): ParsedPanType | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** A candidate PAN. Five letters, four digits, and a letter. The fourth letter is the holder code.

## Examples

```ts
parsePan("abcpd1234f");
// { pan: "ABCPD1234F", holderType: "individual", holderTypeCode: "P" }

parsePan("ABCDD1234F");
// undefined
```

## Edge cases

The value is trimmed and uppercased. Lowercase input is accepted and the returned `PAN` is uppercase. Only ASCII letters match, so a letter that Unicode uppercases to an ASCII one, such as the long s `ſ`, is rejected and not folded. The fourth character must be `P` individual, `C` company, `H` Hindu undivided family, `F` firm, `A` association of persons, `T` trust, `B` body of individuals, `L` local authority, `J` artificial juridical person, or `G` government. Any other fourth character returns `undefined`. There is no public PAN check digit, so the last letter is not verified: `ABCPD1234F` and `ABCPD1234Z` are both read when the rest of the shape matches. A non-string returns `undefined`. `parsePan` does not throw.

## Related

- [`isPan`](../is-pan/is-pan.md) reports whether this function would return a value.
- [`maskPan`](../mask-pan/mask-pan.md) masks a PAN this function accepts.
- [`parseGstin`](../parse-gstin/parse-gstin.md) requires a PAN in the middle of a GSTIN.
