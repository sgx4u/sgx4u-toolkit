# `revealHiddenText`

Decodes ASCII hidden in tag characters outside an RGI emoji tag sequence.

## Import

```ts
import { revealHiddenText } from "@sgx4u/unicode-guard";
```

## Signature

```ts
function revealHiddenText(text: string): string | undefined;
```

## Parameters

### `text`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text that may contain tag characters U+E0020 through U+E007E. Each of those maps to ASCII U+0020 through U+007E.

## Examples

```ts
revealHiddenText("a\u{E0068}\u{E0069}");
// "hi"
```

## Edge cases

Tag characters inside the England, Scotland, or Wales flag sequence are not decoded. Other tag-block characters, including U+E007F, are skipped. The function returns `undefined` when no ASCII was decoded. A non-string `text` throws `TypeError`. A lone surrogate does not throw.

## Related

- [`stripHiddenCharacters`](../strip-hidden-characters/strip-hidden-characters.md) removes those tag characters instead of decoding them.
