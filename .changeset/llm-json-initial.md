---
"@sgx4u/llm-json": minor
---

Summary: First release of @sgx4u/llm-json, for pulling JSON out of model output, repairing it, reading a truncated value, and validating it.

Added: `extractJSON` returns the first JSON object or array in model text, including a truncated one. A `json` code fence is preferred over an untagged fence, and either fence is preferred over prose.

Added: `repairJSON` returns strict JSON text, including a JSON string, number, or literal that has no braces. It fixes fences, trailing and missing commas, quotes, comments, Python and JavaScript literals, raw control characters, and a string that ends in a lone backslash. `undefined` when it cannot.

Added: `parsePartialJSON` parses strict JSON that may be cut off. A pending number is dropped unless `truncatedNumber` is `"keep"`. Malformed text returns `undefined`, which is distinct from a partial value.

Added: `parseLLMJSON` extracts, optionally repairs, parses, and validates against a Standard Schema. `createLLMJSON` returns that function with `schema`, `repair`, `partial`, and `maximumDepth` bound in.

Added: `createJSONStream` and `parseNDJSONStream`, from `@sgx4u/llm-json/stream`, read a web stream of one JSON value or of JSON Lines. A pending number is not emitted until a delimiter arrives.
