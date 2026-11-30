---
"@sgx4u/tool-schema": patch
---

Summary: Error messages name a received value in plain wording that is easier to read.

Changed: `toToolSchema` now writes a received function as `a function` or `a function named parse`, an array as `an array of length 3`, and other objects from their constructor name, such as `a Date` or `an Error`, instead of `Object.prototype.toString` tags. Other thrown errors that name a received value use the same labels.
