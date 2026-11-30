---
"@sgx4u/array": patch
---

Summary: Thrown errors name the function, the parameter, what was expected, and the received value.

Changed: `take` now throws `take: expected "count" to be a finite integer greater than or equal to 0, but received a function named parse.` Other thrown errors in the package use the same shape, including option paths such as `predicates[2]`.
