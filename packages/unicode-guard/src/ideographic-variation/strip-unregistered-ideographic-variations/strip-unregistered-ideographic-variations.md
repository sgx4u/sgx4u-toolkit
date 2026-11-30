# `stripUnregisteredIdeographicVariations`

Returns `text` without ideographic variation selectors that do not form a registered sequence with the character before them.

## Import

```ts
import { stripUnregisteredIdeographicVariations } from "@sgx4u/unicode-guard/ideographic-variation";
```

## Signature

```ts
function stripUnregisteredIdeographicVariations(text: string): string;
```

## Parameters

### `text`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text that may contain variation selectors U+E0100 through U+E01EF (VS17 through VS256). Each one stays only when the character before it and the selector are registered in the Ideographic Variation Database of 2026-08-03.

## Examples

```ts
stripUnregisteredIdeographicVariations("\u4E00\u{E0120}\u3402\u{E0100}");
// "\u4E00\u3402\u{E0100}"

stripUnregisteredIdeographicVariations(
    guardText("a\u200B\u4E00\u{E0120}").text,
);
// "a\u4E00"
```

## Edge cases

An empty string returns an empty string. A selector at the start of the text, after a non-ideograph, or after another selector is removed. VS1 through VS16 and every other character are left as they are, so the function does not replace `guardText`. A lone surrogate does not throw. A non-string `text` throws `TypeError`.

The subpath carries the database, about 17 kB brotli. The root entry does not import it.

## Related

- [`guardText`](../../guard-text/guard-text.md) removes the other hidden characters and keeps VS17 through VS256 after any ideograph. Run this function on its result for the exact rule.
- [`isRegisteredIdeographicVariation`](../is-registered-ideographic-variation/is-registered-ideographic-variation.md) checks one sequence.
