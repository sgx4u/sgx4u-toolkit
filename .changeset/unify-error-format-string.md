---
"@sgx4u/string": patch
---

Summary: Thrown errors name the function, the parameter, what was expected, and the received value.

Changed: `toLowerCase` now throws `toLowerCase: expected "locale" to be a non-empty string, but received "".` Other thrown errors in the package use the same shape, including element paths such as `locale[0]` and config paths such as `config.locale` on `createString`.
