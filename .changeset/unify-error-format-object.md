---
"@sgx4u/object": patch
---

Summary: Thrown errors name the function, the parameter, what was expected, and the received value.

Changed: `findKey` now throws `findKey: expected "findKeyArguments" to be a plain object, but received a function named parse.` Other thrown errors in the package use the same shape, including config paths such as `config.pathStyle`. Policy errors, such as a cycle when `circular` is `"throw"`, stay in the same sentence family.
