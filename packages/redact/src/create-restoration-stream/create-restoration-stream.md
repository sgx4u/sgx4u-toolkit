# `createRestorationStream`

Returns a `TransformStream` that restores placeholders in model output, including placeholders split across chunks.

## Import

```ts
import { createRestorationStream } from "@sgx4u/redact/stream";
```

## Signature

```ts
function createRestorationStream(
    argumentsObject: CreateRestorationStreamArgumentsType,
): TransformStream<string, string>;
```

## Parameters

### `vault`

- **Type:** `RedactionVaultType`
- **Required:** yes
- **Default:**
- **Meaning:** The vault whose placeholders are restored. It is read again whenever an index in `lastIndexByEntityType` rises, so placeholders a redaction stream adds later are restored too. A placeholder added by hand without raising an index is not picked up.

## Examples

```ts
const restored = modelReply.pipeThrough(createRestorationStream({ vault }));
// "Hello <EMA" + "IL_ADDRESS_1>!" comes out as "Hello " + "jane@example.com!"
```

## Edge cases

Only a tail that could be the start of a known placeholder is held back, so ordinary text passes through at once. The joined output equals `restore` on the whole text. A placeholder the vault does not know stays as it is. A chunk that is not a string errors the stream with `TypeError`, and the function throws `TypeError` when its argument is not an object, including an array, or when `vault` is not a vault.

## Related

- [`restore`](../restore/restore.md) restores text that is already complete.
- [`createRedactionStream`](../create-redaction-stream/create-redaction-stream.md) redacts the text sent to the model.
