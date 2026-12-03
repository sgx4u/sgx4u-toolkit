# `stripHTMLTags`

Removes HTML tags with a single left-to-right scan.

## Import

```ts
import { stripHTMLTags } from "@sgx4u/string";
```

## Signature

```ts
function stripHTMLTags(value: string): string;
function stripHTMLTags(options: StripHTMLTagsOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text that may contain tags.

### `allowedTags`

- **Type:** `readonly string[]`
- **Required:** no
- **Default:** `[]`
- **Meaning:** Tag names to keep, compared as lowercase ASCII names. The original tag text is copied when the name is listed. Attributes on a kept tag are copied with it. Names that are not listed are removed, and the text between tags stays.

## Examples

```ts
stripHTMLTags("<b>hi</b>");
// "hi"
```

## Edge cases

`allowedTags` keeps those tags. Comments are removed. Throws `TypeError` when `allowedTags` is present and is not an array of strings.

## Related

- [`escapeHTML`](../escape-html/escape-html.md) Escapes the five ASCII markup characters.
- [`unescapeHTML`](../unescape-html/unescape-html.md) Reverses `escapeHTML`.
- [`escapeHTMLEntities`](../escape-html-entities/escape-html-entities.md) Escapes markup and named characters.
- [`unescapeHTMLEntities`](../unescape-html-entities/unescape-html-entities.md) Decodes named and numeric character references.
- [`parseHTMLFragment`](../parse-html-fragment/parse-html-fragment.md) Parses HTML into a tree by the WHATWG tokenizer rules when tags must be read, not removed.
