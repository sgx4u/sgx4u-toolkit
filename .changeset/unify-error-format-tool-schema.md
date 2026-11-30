---
"@sgx4u/tool-schema": patch
---

Summary: Thrown errors name the function, the parameter, what was expected, and the received value.

Changed: `toToolSchema` now throws `toToolSchema: expected "options" to be an object, but received a function named parse.` Other thrown errors in the package use the same shape, including option paths such as `options.provider` and `options.format`.
