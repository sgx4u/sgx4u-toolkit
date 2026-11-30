# `hasHiddenCharacters`

Reports whether `text` contains a hidden character.

## Import

```ts
import { hasHiddenCharacters } from "@sgx4u/unicode-guard";
```

## Signature

```ts
function hasHiddenCharacters(
    text: string,
    options?: HasHiddenCharactersOptions,
): boolean;
```

## Parameters

### `text`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text to scan.

### `keep`

- **Type:** `KeepPolicy`
- **Required:** no
- **Default:** the `KeepPolicy` defaults
- **Meaning:** Same exceptions as `guardText`. A kept character does not count.

## Examples

```ts
hasHiddenCharacters("a\u200Bb");
// true

hasHiddenCharacters("plain");
// false
```

## Edge cases

An empty string returns `false`. Emoji that the default policy keeps, including a family ZWJ sequence, returns `false`. A non-string `text` or a non-object `options` throws `TypeError`.

## Related

- [`findHiddenCharacters`](../find-hidden-characters/find-hidden-characters.md) lists the characters instead of reporting whether any exist.
