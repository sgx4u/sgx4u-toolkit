---
"@sgx4u/llm-json": patch
---

Summary: Error messages name a received value in plain wording that is easier to read.

Changed: `parsePartialJSON` now writes a received function as `a function` or `a function named parse`, an array as `an array of length 3`, a plain object as `an object`, and other objects from their constructor name, such as `a Date` or `a Map`, instead of `Object.prototype.toString` tags. Other thrown errors that name a received value use the same labels.
