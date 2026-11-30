# `findHiddenCharacters`

Lists hidden characters without changing the text.

## Import

```ts
import { findHiddenCharacters } from "@sgx4u/unicode-guard";
```

## Signature

```ts
function findHiddenCharacters(
    text: string,
    options?: FindHiddenCharactersOptions,
): RemovedHiddenCharacter[];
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
- **Meaning:** Same exceptions as `guardText`.

## Examples

```ts
findHiddenCharacters("a\u200Bb");
// [{ codePoint: 0x200b, index: 1, reason: "zero-width" }]
```

## Edge cases

The result is the `removed` list `guardText` would produce in `detect` mode. An empty string returns an empty list. A non-string `text` or a non-object `options` throws `TypeError`.

## Related

- [`guardText`](../guard-text/guard-text.md) also returns the text after the chosen mode.
- [`hasHiddenCharacters`](../has-hidden-characters/has-hidden-characters.md) reports only whether the list would be empty.
