---
"@sgx4u/llm-json": minor
---

Summary: First release of @sgx4u/llm-json, for pulling JSON out of model output, repairing it, reading a truncated value, and validating it.

Added: `extractJson` returns the first JSON object or array in model text, including a truncated one. A `json` code fence is preferred over an untagged fence, and either fence is preferred over prose.

Added: `repairJson` returns strict JSON text, including a JSON string, number, or literal that has no braces. It fixes fences, trailing and missing commas, quotes, comments, Python and JavaScript literals, raw control characters, and a string that ends in a lone backslash. `undefined` when it cannot.

Fixed: `repairJson` and `parseLlmJson` read the character after a `\u` escape with fewer than four hex digits as a normal string character. A short escape no longer swallows the closing quote or the next escape, so `{"a": "\u12"}` repairs to `{"a":""}`.

Fixed: `parsePartialJson` reports `truncatedAt` for a truncation inside nested arrays as the index of the open child. `[[1],[2,` gave `/2/1` and now gives `/1/1`.

Fixed: `parseLlmJson`, `createLlmJson`, `createJsonStream`, and `parseNdjsonStream` accept a callable Standard Schema, such as an ArkType type, instead of throwing `TypeError`.

Fixed: `createJsonStream` and `parseNdjsonStream` no longer yield an unchanged value after a chunk that only names an object key.

Fixed: `createJsonStream` yields the complete value when text follows it, instead of yielding nothing when the value and the text arrive in one chunk. The read now ends at that text and cancels the source, so whether the value is yielded no longer depends on where chunks split.

Fixed: `parseNdjsonStream` no longer yields an identical incomplete item a second time when the stream ends on an unfinished last line.

Added: `parsePartialJson` parses strict JSON that may be cut off. A pending number is dropped unless `truncatedNumber` is `"keep"`. Malformed text returns `undefined`, which is distinct from a partial value.

Added: `parseLlmJson` extracts, optionally repairs, parses, and validates against a Standard Schema. `createLlmJson` returns that function with `schema`, `repair`, `partial`, and `maximumDepth` bound in.

Added: `createJsonStream` and `parseNdjsonStream`, from `@sgx4u/llm-json/stream`, read a web stream of one JSON value or of JSON Lines. A pending number is not emitted until a delimiter arrives.

Changed: `parsePartialJson` now writes a received function as `a function` or `a function named parse`, an array as `an array of length 3`, a plain object as `an object`, and other objects from their constructor name, such as `a Date` or `a Map`, instead of `Object.prototype.toString` tags. Other thrown errors that name a received value use the same labels.

Changed: `parseLlmJson` now throws `parseLlmJson: expected "options.maximumDepth" to be an integer greater than or equal to 1, but received a function named parse.` Other thrown errors in the package use the same shape, including option paths such as `options.schema` and `options.emit`.

Fixed: `parseLlmJson` and `createLlmJson` keep a complete JSON string that contains `{` or `[`, such as `"{"`, instead of extracting the bracket inside it as an object or array.

Changed: `parseLlmJson`, `createLlmJson`, `extractJson`, `repairJson`, `parsePartialJson`, `createJsonStream`, `parseNdjsonStream`, and the related types now write abbreviations as ordinary words.
