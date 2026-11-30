---
"@sgx4u/contrast": patch
---

Summary: Thrown errors name the function, the parameter, what was expected, and the received value.

Changed: `parseColor` now throws `parseColor: expected "value" to be a string, but received a function named parse.` Other thrown errors in the package use the same shape, including paths such as `foreground` and `color.alpha`.
