# `escapeHTML`

Escapes the five ASCII characters that start HTML markup.

## Import

```ts
import { escapeHTML } from "@sgx4u/string";
```

## Signature

```ts
function escapeHTML(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
escapeHTML("<b>");
// "&lt;b&gt;"
```

## Edge cases

A non-string returns `undefined`.

## Related

- [`unescapeHTML`](../unescape-html/unescape-html.md) Reverses `escapeHTML`.
- [`escapeHTMLEntities`](../escape-html-entities/escape-html-entities.md) Escapes markup and named characters.
- [`unescapeHTMLEntities`](../unescape-html-entities/unescape-html-entities.md) Decodes named and numeric character references.
- [`stripHTMLTags`](../strip-html-tags/strip-html-tags.md) Removes tags and leaves the text.

