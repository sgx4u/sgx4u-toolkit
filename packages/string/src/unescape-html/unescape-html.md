# `unescapeHTML`

Reverses `escapeHTML` and decodes numeric character references.

## Import

```ts
import { unescapeHTML } from "@sgx4u/string";
```

## Signature

```ts
function unescapeHTML(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
unescapeHTML("&amp;");
// "&"
```

## Edge cases

`&nbsp;` is left unchanged. Use `@sgx4u/string/html-entities` for named entities.

## Related

- [`escapeHTML`](../escape-html/escape-html.md) Escapes the five ASCII markup characters.
- [`escapeHTMLEntities`](../escape-html-entities/escape-html-entities.md) Escapes markup and named characters.
- [`unescapeHTMLEntities`](../unescape-html-entities/unescape-html-entities.md) Decodes named and numeric character references.
- [`stripHTMLTags`](../strip-html-tags/strip-html-tags.md) Removes tags and leaves the text.
