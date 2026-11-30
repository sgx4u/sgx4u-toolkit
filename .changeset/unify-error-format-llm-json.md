---
"@sgx4u/llm-json": patch
---

Summary: Thrown errors name the function, the parameter, what was expected, and the received value.

Changed: `parseLLMJSON` now throws `parseLLMJSON: expected "options.maximumDepth" to be an integer greater than or equal to 1, but received a function named parse.` Other thrown errors in the package use the same shape, including option paths such as `options.schema` and `options.emit`.
