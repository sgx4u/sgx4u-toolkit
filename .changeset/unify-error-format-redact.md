---
"@sgx4u/redact": patch
---

Summary: Thrown errors name the function, the parameter, what was expected, and the received value.

Changed: `redact` now throws `redact: expected "detectors" to be an array, but received an object.` Other thrown errors in the package use the same shape, including paths such as `detectors[0]`, `holdBack`, and `formatPlaceholder`.
