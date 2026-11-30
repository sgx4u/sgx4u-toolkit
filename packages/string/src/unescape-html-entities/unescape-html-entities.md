# `unescapeHTMLEntities`

Decodes HTML character references in `value`.

## Import

```ts
import { unescapeHTMLEntities } from "@sgx4u/string/html-entities";
```

## Signature

```ts
function unescapeHTMLEntities(value: string): string | undefined;
function unescapeHTMLEntities(
    options: UnescapeHTMLEntitiesOptionsType,
): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text that may contain character references.

### `level`

- **Type:** `HtmlEntityLevelType`
- **Required:** no
- **Default:** `"xml"`
- **Meaning:** Which named characters are recognized. Numeric references are recognized at every level.

## Examples

```ts
unescapeHTMLEntities("&amp;"); // "&"
```

## Edge cases

An unrecognized reference is left in place. When the letters before a `;` are not a name but start with a legacy name, that legacy name is decoded, as browsers do: `&notit;` becomes `¬it;`. A non-string returns `undefined`.

## Related

- [`escapeHTML`](../escape-html/escape-html.md) Escapes the five ASCII markup characters.
- [`unescapeHTML`](../unescape-html/unescape-html.md) Reverses `escapeHTML`.
- [`escapeHTMLEntities`](../escape-html-entities/escape-html-entities.md) Escapes markup and named characters.
- [`stripHTMLTags`](../strip-html-tags/strip-html-tags.md) Removes tags and leaves the text.
- [`tokenizeHTML`](../tokenize-html/tokenize-html.md) Decodes references in HTML text and attribute values while it tokenizes.
