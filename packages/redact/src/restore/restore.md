# `restore`

Replaces every placeholder the vault knows with its original value.

## Import

```ts
import { restore } from "@sgx4u/redact";
```

## Signature

```ts
function restore(argumentsObject: RestoreArgumentsType): string;
```

## Parameters

### `text`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text with placeholders, such as a model reply to redacted text. It is not changed.

### `vault`

- **Type:** `RedactionVaultType`
- **Required:** yes
- **Default:**
- **Meaning:** The vault `redact` returned, or one restored from storage.

## Examples

```ts
const { text, vault } = redact({ text: "Mail jane@example.com" });
restore({ text: "I wrote to <EMAIL_ADDRESS_1>.", vault });
// "I wrote to jane@example.com."

restore({ text: "<EMAIL_ADDRESS_9>", vault });
// "<EMAIL_ADDRESS_9>"
```

## Edge cases

A placeholder the vault does not know stays as it is. The text is scanned once, so a restored value that itself looks like a placeholder is not replaced again. When two placeholders start the same way, the longer one wins. Placeholders are matched as plain text, never as a pattern. An empty vault returns the text unchanged. `restore` throws `TypeError` when its argument is not an object, including an array, `text` is not a string, or `vault` is not a vault.

## Related

- [`redact`](../redact/redact.md) creates the placeholders and the vault.
- [`createRestorationStream`](../create-restoration-stream/create-restoration-stream.md) restores model output that arrives in chunks.
