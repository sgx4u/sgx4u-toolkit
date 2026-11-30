# `guardText`

Reports hidden characters and strips, detects, or escapes them.

## Import

```ts
import { guardText } from "@sgx4u/unicode-guard";
```

## Signature

```ts
function guardText(text: string, options?: GuardTextOptions): GuardTextResult;
```

## Parameters

### `text`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text to scan. A lone surrogate is kept and does not throw.

### `mode`

- **Type:** `"strip" | "detect" | "escape"`
- **Required:** no
- **Default:** `"strip"`
- **Meaning:** `strip` removes hidden characters. `detect` returns the input unchanged and still fills `removed`. `escape` replaces each hidden character with a `<U+XXXX>` marker.

### `keep`

- **Type:** `KeepPolicy`
- **Required:** no
- **Default:** emoji sequences, script joiners, and directional marks in right-to-left text are kept. Bidi controls are removed.
- **Meaning:** Exceptions to the default removal policy. See the package README.

### `normalize`

- **Type:** `"NFC" | "NFKC" | false`
- **Required:** no
- **Default:** `false`
- **Meaning:** Applied to the strip or escape result. Ignored when `mode` is `"detect"`.

## Examples

```ts
guardText("a\u200Bb").text;
// "ab"

guardText("a\u200Bb", { mode: "escape" }).text;
// "a<U+200B>b"
```

## Edge cases

An empty string returns that string and an empty `removed` list. Tab, line feed, and carriage return stay. A leading U+FEFF stays; a later one is removed. VS17 through VS256 stay after any ideograph, registered or not, and are removed elsewhere. `detect` never changes the text, including when `normalize` is set. A non-string `text`, a non-object `options` or `keep`, or an unknown `mode` or `normalize` throws `TypeError`. The message names the argument and the received value.

## Related

- [`stripHiddenCharacters`](../strip-hidden-characters/strip-hidden-characters.md) returns only the stripped string.
- [`findHiddenCharacters`](../find-hidden-characters/find-hidden-characters.md) returns only the report.
- [`revealHiddenText`](../reveal-hidden-text/reveal-hidden-text.md) decodes ASCII hidden in tag characters.
- [`stripUnregisteredIdeographicVariations`](../ideographic-variation/strip-unregistered-ideographic-variations/strip-unregistered-ideographic-variations.md) removes VS17 through VS256 that are not registered for the ideograph before them.
