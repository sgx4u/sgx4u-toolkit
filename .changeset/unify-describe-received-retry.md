---
"@sgx4u/retry": patch
---

Summary: Error messages name a received function or array with the same labels as the other toolkit packages.

Changed: `getBackoffDelay` now writes a received function as `[object Function]` and an array as `[object Array]` in its error messages. Other thrown errors that name a received value use the same labels. They already used a `1n` suffix for bigints and `Object.prototype.toString` tags for other objects.
