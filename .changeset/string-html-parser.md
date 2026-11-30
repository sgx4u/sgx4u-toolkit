---
"@sgx4u/string": minor
---

Summary: Add the `@sgx4u/string/html-parser` subpath with a WHATWG HTML tokenizer and a tolerant tree builder.

Added: `tokenizeHTML` and `parseHTMLFragment` on `@sgx4u/string/html-parser`. `tokenizeHTML` returns a lazy generator of start-tag, end-tag, text, comment, and doctype tokens with UTF-16 offsets and decoded text and attribute values. `parseHTMLFragment` returns a tree of plain element, text, and comment nodes built without recursion, with `maximumDepth` defaulting to 512. A non-string returns `undefined`.
Added: `HTMLTokenType`, `HTMLAttributeType`, `HTMLNodeType`, `HTMLFragmentType`, and `ParseHTMLFragmentOptionsType` are exported from `@sgx4u/string/html-parser`.
Fixed: `unescapeHTMLEntities` decodes the longest legacy name at the start of an unknown name that ends in `;`, as browsers do, so `"&notit;"` becomes `"¬it;"` and `"&ampx;"` becomes `"&x;"`. They were left unchanged.
