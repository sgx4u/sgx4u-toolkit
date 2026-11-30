---
"@sgx4u/array": patch
---

Summary: Error messages name a received bigint, function, or array with the same labels as the other toolkit packages.

Changed: Thrown errors now write a bigint as `1n`, a function as `[object Function]`, and an array as `[object Array]`. They already used `Object.prototype.toString` tags for other objects.
