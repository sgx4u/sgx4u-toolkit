# `escapeHTMLEntities`

Escapes characters that HTML or XML would treat as markup.

## Import

```ts
import { escapeHTMLEntities } from "@sgx4u/string/html-entities";
```

## Signature

```ts
function escapeHTMLEntities(value: string): string | undefined;
function escapeHTMLEntities(
    options: EscapeHTMLEntitiesOptionsType,
): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `level`

- **Type:** `HtmlEntityLevelType`
- **Required:** no
- **Default:** `"xml"`
- **Meaning:** Which named-character set to use.

## Examples

```ts
escapeHTMLEntities("<"); // "&lt;"
```

## Edge cases

`level` is `xml`, `html4`, or `html5`. An unknown level throws `RangeError`. Throws `TypeError` when `level` is present and is not a string.

## Related

- [`escapeHTML`](../escape-html/escape-html.md) Escapes the five ASCII markup characters.
- [`unescapeHTML`](../unescape-html/unescape-html.md) Reverses `escapeHTML`.
- [`unescapeHTMLEntities`](../unescape-html-entities/unescape-html-entities.md) Decodes named and numeric character references.
- [`stripHTMLTags`](../strip-html-tags/strip-html-tags.md) Removes tags and leaves the text.
