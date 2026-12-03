# `createMarkdownConverter`

Returns `toMarkdown` with `config` bound in as the defaults.

## Import

```ts
import { createMarkdownConverter } from "@sgx4u/to-markdown";
```

## Signature

```ts
function createMarkdownConverter(
    config?: MarkdownConverterConfigType,
): MarkdownConverterType;
```

`MarkdownConverterType` has one member, `toMarkdown`, which has the same two forms as the package's `toMarkdown`: a string returns a string, and an options object returns the result object.

## Parameters

### `config`

- **Type:** `Omit<ToMarkdownArgumentsType, "html">`
- **Required:** no
- **Default:** `{}`
- **Meaning:** The defaults for every call: `preset`, `baseUrl`, `dropElements`, `maxTokens`, `countTokens`, `truncationMarker`, and `minimumCodeLines`, each as documented for [`toMarkdown`](../to-markdown/to-markdown.md). A value that is not an object throws `TypeError`. A bad option throws when the converter is created, with a path such as `config.maxTokens`, not on the first call.

## Examples

```ts
const toPrompt = createMarkdownConverter({
    preset: "llm",
    baseUrl: "https://example.com/",
    maxTokens: 2000,
});

toPrompt.toMarkdown('<nav>Menu</nav><p><a href="/a">A</a></p>');
// "[A](https://example.com/a)"

toPrompt.toMarkdown({ html: pageHtml, maxTokens: 500 }).truncated;
// true when the page needs more than 500 tokens

toPrompt.toMarkdown({ html: pageHtml, truncationMarker: null }).markdown;
// the page cut to 2000 tokens, with no marker
```

## Edge cases

A field set on a call replaces the stored default for that call. That includes `dropElements`, which is replaced, not added to. A field that is missing or `undefined` keeps the stored default. A `null` `truncationMarker` is a value, so it turns the stored marker off for that call.

The config is read once, and `dropElements` is copied, so changing the config object or its array afterward has no effect, and the function does not change them. Two converters share nothing, and `toMarkdown` from the package keeps its own defaults. An `html` field in the config is ignored.

A call's options are checked like `toMarkdown`'s, and an error names `toMarkdown` and `options.…`. A stored marker that cannot fit a call's `maxTokens` throws `RangeError` on that call, not when the converter is created.
