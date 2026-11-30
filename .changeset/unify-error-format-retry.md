---
"@sgx4u/retry": patch
---

Summary: Thrown errors name the function, the parameter, what was expected, and the received value.

Changed: `getBackoffDelay` and `retry` now throw `getBackoffDelay: expected "attempt" to be a finite integer greater than or equal to 1, but received 0.` Other thrown errors in the package use the same shape. `createRetry` names `createRetry` when a bound option is invalid at creation.
