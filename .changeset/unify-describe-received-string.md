---
"@sgx4u/string": patch
---

Summary: Error messages name a received value in plain wording that is easier to read.

Changed: `getOrdinal` and `toLowerCase` now write a received function as `a function` or `a function named parse`, an array as `an array of length 3`, a plain object as `an object`, and other objects from their constructor name, such as `a Date` or `an Error`. Other thrown errors that name a received value use the same labels. A bigint is still written as `1n`.
