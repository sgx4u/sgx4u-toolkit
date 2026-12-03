# `parseGstin`

Reads a GSTIN into its state, PAN, entity number, and check character.

## Import

```ts
import { parseGstin } from "@sgx4u/india";
```

## Signature

```ts
function parseGstin(value: unknown): ParsedGstinType | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** A candidate GSTIN. Fifteen characters: state code, PAN, entity number, `Z`, and a check character.

## Examples

```ts
parseGstin("27abcpd1234f1zc");
// { gstin: "27ABCPD1234F1ZC", stateCode: "27", stateName: "Maharashtra", pan: "ABCPD1234F", entityNumber: "1", checkCharacter: "C" }

parseGstin("27ABCPD1234F1ZD");
// undefined
```

## Edge cases

The value is trimmed and uppercased. Only ASCII letters match, so a letter that Unicode uppercases to an ASCII one, such as the long s `ſ` or the dotless i `ı`, is rejected and not folded. The PAN in the middle must pass `parsePan`. The entity number is `1` to `9` or `A` to `Z`. The fourteenth character is `Z`. The check character is base 36: weights alternate 1 and 2 over the first 14 characters, each product contributes its quotient and remainder by 36, and the check is `(36 - sum mod 36) mod 36`. A wrong check character returns `undefined`.

State codes were checked on 30 Nov 2026 against the GSTN e-invoice master codes (https://einvoice1.gst.gov.in/Others/MasterCodes) and the e-way bill state list (https://docs.ewaybillgst.gov.in/apidocs/state-code.html). Codes `01` to `38` are accepted except `28`, which was undivided Andhra Pradesh and is now `37`. Code `26` is the canonical code for Dadra and Nagar Haveli and Daman and Diu. Code `25` is a legacy code; the e-invoice list still names it Daman and Diu, and `stateName` uses the merged union territory for both `25` and `26`. Code `97` is Other Territory. The two lists disagree on `96` versus `99` for other countries, so v0 accepts neither. Code `21` is Odisha here; the e-way bill list still says Orissa.

v0 accepts only this regular pattern. A UIN or non-resident number that does not contain a PAN, and any number whose 14th character is not `Z`, returns `undefined`. The regular pattern has no separate marker for TDS or TCS, so a number that matches it is accepted. A non-string returns `undefined`. `parseGstin` does not throw. On a successful parse `stateName` is the mapped name. The type still includes `undefined`.

## Related

- [`isGstin`](../is-gstin/is-gstin.md) reports whether this function would return a value.
- [`parsePan`](../parse-pan/parse-pan.md) is the PAN check used for characters 3 to 12.
