# `redact`

Replaces personal data and secrets in text with reversible placeholders or masks.

## Import

```ts
import { redact } from "@sgx4u/redact";
```

## Signature

```ts
function redact(argumentsObject: RedactArgumentsType): RedactResultType;
```

## Parameters

### `text`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text to scan. It is not changed.

### `detectors`

- **Type:** `readonly (RedactionDetectorNameType | RedactionDetectorType)[]`
- **Required:** no
- **Default:** `["secrets", "email", "creditCard", "aadhaar", "pan", "upiId", "phone", "ipAddress"]`
- **Meaning:** Built-in detector names, detector constants such as `emailDetector`, and custom detectors. The order breaks ties between overlapping matches of the same length. A name pulls in every detector it stands for, so pass detector constants to keep a bundle small.

### `style`

- **Type:** `"placeholder" | "mask"`
- **Required:** no
- **Default:** `"placeholder"`
- **Meaning:** `"placeholder"` swaps each value for a placeholder recorded in the vault, so `restore` can put it back. `"mask"` swaps it for a short hint such as `j***@example.com` and records nothing, so it cannot be reversed.

### `vault`

- **Type:** `RedactionVaultType`
- **Required:** no
- **Default:** A new, empty vault.
- **Meaning:** The vault from an earlier call, for example the previous turn of a conversation. A value already in it keeps its placeholder, and numbering continues. The vault is copied, not changed.

### `formatPlaceholder`

- **Type:** `(entityType: string, index: number) => string`
- **Required:** no
- **Default:** `` (entityType, index) => `<${entityType}_${index}>` ``
- **Meaning:** Builds the placeholder for the `index`-th value of an entity type, counting from 1. It must return a different non-empty string for each index. Placeholders with a clear start and end, like the default, cannot be confused with the text around them.

## Examples

```ts
const { text, vault, findings } = redact({
    text: "Mail jane@example.com or call +44 20 7946 0958.",
});
// text: "Mail <EMAIL_ADDRESS_1> or call <PHONE_NUMBER_1>."
// vault.originalValuesByPlaceholder: {
//     "<EMAIL_ADDRESS_1>": "jane@example.com",
//     "<PHONE_NUMBER_1>": "+44 20 7946 0958",
// }
// findings[0]: { entityType: "EMAIL_ADDRESS", start: 5, end: 21, placeholder: "<EMAIL_ADDRESS_1>" }

redact({ text: "Card 4111 1111 1111 1111", style: "mask" }).text;
// "Card **** **** **** 1111"

redact({ text: "john@example.com", vault }).text;
// "<EMAIL_ADDRESS_2>"
```

## Edge cases

Text with no findings comes back unchanged with an empty `findings` array. The same value always gets the same placeholder within one vault, even when two detectors would name it differently. A new placeholder skips any index whose placeholder already appears in the input or the vault, so `<EMAIL_ADDRESS_1>` typed by a user is never confused with a real address. When matches overlap, the longest wins; a tie goes to the detector listed first, then to the earlier start. Findings carry positions and placeholders but never the original value, so they are safe to log. The vault holds the original personal data and secrets, so store and delete it with the same care. `redact` throws `TypeError` when its argument is not an object, including an array, `text` is not a string, a detector is not `{ entityType, find }`, `formatPlaceholder` is not a function or returns an empty or non-string value, a custom `mask` returns a non-string, or the vault has the wrong shape. It throws `RangeError` for an unknown detector name or style, a custom detector range outside the text or with no characters, and a `formatPlaceholder` that returns the same text for two indexes.

## Related

- [`restore`](../restore/restore.md) puts the original values back.
- [`createRedactor`](../create-redactor/create-redactor.md) binds detectors, style, and placeholder format once.
- [`createRedactionStream`](../create-redaction-stream/create-redaction-stream.md) redacts text that arrives in chunks.
