---
"@sgx4u/string": minor
---

Summary: Add the `@sgx4u/string/html-parser` subpath with a WHATWG HTML tokenizer and a tolerant tree builder.

Added: `tokenizeHTML` and `parseHTMLFragment` on `@sgx4u/string/html-parser`. `tokenizeHTML` returns a lazy generator of start-tag, end-tag, text, comment, and doctype tokens with UTF-16 offsets and decoded text and attribute values. `parseHTMLFragment` returns a tree of plain element, text, and comment nodes built without recursion, with `maximumDepth` defaulting to 512. A non-string returns `undefined`.
Added: `getHTMLAttributeURLScheme` on `@sgx4u/string/html-parser` returns the lowercase scheme of an HTML attribute URL, or `undefined` for a relative URL. It ignores leading control characters and spaces and removes tabs and line breaks, as a browser does, so `"java\tscript:"` is `"javascript"`. A non-string throws a `TypeError`.
Added: `HTMLTokenType`, `HTMLAttributeType`, `HTMLNodeType`, `HTMLFragmentType`, and `ParseHTMLFragmentOptionsType` are exported from `@sgx4u/string/html-parser`.
Fixed: `unescapeHTMLEntities` decodes the longest legacy name at the start of an unknown name that ends in `;`, as browsers do, so `"&notit;"` becomes `"¬it;"` and `"&ampx;"` becomes `"&x;"`. They were left unchanged.
Changed: `unescapeHTMLEntities` decodes numeric references as browsers do at every level. `&#0;`, a surrogate, or a value above `U+10FFFF` becomes `U+FFFD` instead of staying as written, and `&#128;` through `&#159;` are remapped to Windows-1252, so `"&#x80;"` becomes `"€"` instead of `"\u0080"`. Unmapped C1 code points, noncharacters, and other controls are kept. The `unescapeHTMLEntities` function returned by `createHTMLEntities` changes the same way.
