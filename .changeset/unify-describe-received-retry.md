---
"@sgx4u/retry": patch
---

Summary: Error messages name a received function or array with the same labels as the other toolkit packages.

Changed: Thrown errors now write a function as `[object Function]` and an array as `[object Array]`. They already used a `1n` suffix for bigints and `Object.prototype.toString` tags for other objects.
