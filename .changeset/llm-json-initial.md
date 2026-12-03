---
"@sgx4u/llm-json": minor
---

Summary: First release of @sgx4u/llm-json, for pulling JSON out of model output, repairing it, reading a truncated value, and validating it.

Added: `extractJSON` returns the first JSON object or array in model text, including a truncated one. A `json` code fence is preferred over an untagged fence, and either fence is preferred over prose.

Added: `repairJSON` returns strict JSON text, including a JSON string, number, or literal that has no braces. It fixes fences, trailing and missing commas, quotes, comments, Python and JavaScript literals, raw control characters, and a string that ends in a lone backslash. `undefined` when it cannot.

Added: `parsePartialJSON` parses strict JSON that may be cut off. A pending number is dropped unless `truncatedNumber` is `"keep"`. Malformed text returns `undefined`, which is distinct from a partial value.

Added: `parseLLMJSON` extracts, optionally repairs, parses, and validates against a Standard Schema. `createLLMJSON` returns that function with `schema`, `repair`, `partial`, and `maximumDepth` bound in.

Added: `createJSONStream` and `parseNDJSONStream`, from `@sgx4u/llm-json/stream`, read a web stream of one JSON value or of JSON Lines. A pending number is not emitted until a delimiter arrives.

Changed: `parsePartialJSON` now writes a received function as `a function` or `a function named parse`, an array as `an array of length 3`, a plain object as `an object`, and other objects from their constructor name, such as `a Date` or `a Map`, instead of `Object.prototype.toString` tags. Other thrown errors that name a received value use the same labels.

Changed: `parseLLMJSON` now throws `parseLLMJSON: expected "options.maximumDepth" to be an integer greater than or equal to 1, but received a function named parse.` Other thrown errors in the package use the same shape, including option paths such as `options.schema` and `options.emit`.
