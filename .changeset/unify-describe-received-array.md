---
"@sgx4u/array": patch
---

Summary: Error messages name a received bigint, function, or array with the same labels as the other toolkit packages.

Changed: `take` now writes a received bigint as `1n`, a function as `[object Function]`, and an array as `[object Array]` in its error messages. Other thrown errors that name a received value use the same labels. They already used `Object.prototype.toString` tags for other objects.
