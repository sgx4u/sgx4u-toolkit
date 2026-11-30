---
"@sgx4u/chunk": patch
---

Summary: Thrown errors name the function, the parameter, what was expected, and the received value.

Changed: `chunkText` now throws `chunkText: expected "options.maxTokens" to be a positive integer, but received a function named parse.` Other thrown errors in the package use the same shape, including option paths such as `config.maxTokens` on `createChunker` and `options.marker`.
