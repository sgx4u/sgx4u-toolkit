# `createRedactionStream`

Returns a `TransformStream` that redacts text as it flows, catching values split across chunks.

## Import

```ts
import { createRedactionStream } from "@sgx4u/redact/stream";
```

## Signature

```ts
function createRedactionStream(
    argumentsObject?: CreateRedactionStreamArgumentsType,
): RedactionStreamType;
```

## Parameters

### `detectors`

- **Type:** `readonly (RedactionDetectorNameType | RedactionDetectorType)[]`
- **Required:** no
- **Default:** Every built-in detector.
- **Meaning:** The same as for `redact`.

### `style`

- **Type:** `"placeholder" | "mask"`
- **Required:** no
- **Default:** `"placeholder"`
- **Meaning:** The same as for `redact`.

### `vault`

- **Type:** `RedactionVaultType`
- **Required:** no
- **Default:** A new, empty vault.
- **Meaning:** A vault from an earlier call. It is copied; the stream fills the copy, which it returns as `vault`.

### `formatPlaceholder`

- **Type:** `(entityType: string, index: number) => string`
- **Required:** no
- **Default:** `<ENTITY_TYPE_N>`
- **Meaning:** The same as for `redact`.

### `holdBack`

- **Type:** `number`
- **Required:** no
- **Default:** The longest `maximumLength` of the detectors plus 8: 329 for the built-in detectors. A custom detector without `maximumLength` counts as 256.
- **Meaning:** Characters held back at the end of the text received so far, so a value split across chunks is still found. Text that could still become a JWT, and an open PEM private key block, is held back until it can no longer change, up to 16 400 characters, whatever this is set to.

### `maximumHeldLength`

- **Type:** `number`
- **Required:** no
- **Default:** `32768`, twice the longest built-in match, so no single built-in value reaches it.
- **Meaning:** The most characters the stream holds back before it writes them out anyway. Only a chain of overlapping matches, a custom detector, or a `holdBack` above the cap reaches it. Then the held text is settled as if the input paused there: every match found so far is redacted, a match that crosses the cut is written whole and redacted rather than split, and the text after the cut is scanned as new input.

## Examples

```ts
const { stream, vault } = createRedactionStream();
const redacted = textStream.pipeThrough(stream);
// "Mail jane@exa" + "mple.com" comes out as "Mail <EMAIL_ADDRESS_1>"
// once the stream has seen enough text after the address.
```

## Edge cases

Text is held back until no match can still change, then written out, so output lags input by up to `holdBack` characters and everything left is written when the input closes. For any split of the input, the joined output and the vault equal what `redact` returns for the whole text. There are two exceptions. First, placeholder collisions: the stream keeps a new placeholder clear of the text it has received so far, while `redact` sees the whole text, so a later chunk that already contains, say, `<EMAIL_ADDRESS_1>` can differ. Second, the `maximumHeldLength` cap. A chain of overlapping matches is held until it ends, because a later, longer match can change every choice in it; in ordinary text such chains are a few characters long. When a chain passes the cap, the stream settles it early, so a later, longer overlapping match can no longer win, and the output for that stretch can differ from `redact`. The safer side is kept: every match already found is redacted, and a match is never cut in two. A value that has not fully arrived when the cap is reached cannot be known, so with a cap below a value's length, its start can be written out unredacted; the default cap is above every built-in value.

Memory stays bounded. Held text never passes the cap. For the collision check the stream keeps only text that could be a placeholder: each entity type's placeholders share a start, such as `<EMAIL_ADDRESS_`, and only text that starts with one of these, up to 32 characters past it, is kept, plus a short tail. A placeholder that does not start that way is checked against the tail only. If `formatPlaceholder` gives an entity type's first two placeholders no common start, the stream keeps all received text for that check instead, which is exact but grows with the input. Held text longer than `holdBack` is scanned again only once it has doubled, which keeps the stream linear but can delay output by up to that length. Whitespace is not a safe cut, because phone numbers, card numbers, Aadhaar numbers, and PEM blocks contain spaces. A chunk that is not a string errors the stream with `TypeError`. The function throws `TypeError` for an option or vault of the wrong type, including an array as the arguments object, and `RangeError` for an unknown detector name or style, or a `holdBack` or `maximumHeldLength` that is not a non-negative integer.

## Related

- [`redact`](../redact/redact.md) redacts text that is already complete.
- [`createRestorationStream`](../create-restoration-stream/create-restoration-stream.md) restores the model's streamed reply.
