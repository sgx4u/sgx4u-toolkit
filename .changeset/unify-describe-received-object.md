---
"@sgx4u/object": patch
---

Summary: Error messages name a received value in plain wording that is easier to read.

Changed: `maskValues` now writes a received plain object as `an object` instead of `[object Object]`. Other thrown errors that name a received value use the same labels: a function is `a function` or `a function named parse`, an array is `an array of length 3`, and other objects use their constructor name, such as `a Date` or `an Error`.
