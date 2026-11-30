---
"@sgx4u/boolean": patch
---

Summary: Thrown errors name the function, the parameter, what was expected, and the received value.

Changed: `parseBoolean` now throws `parseBoolean: expected "locale" to be a string, but received a function named parse.` Other thrown errors in the package use the same shape, including option paths such as `config.truthyWords` and `predicates[2]`.
