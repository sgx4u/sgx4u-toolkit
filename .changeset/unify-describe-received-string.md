---
"@sgx4u/string": patch
---

Summary: Error messages name a received bigint, function, array, or object with the same labels as the other toolkit packages.

Changed: `getOrdinal` and `toLowerCase` now write a received bigint as `1n`, a function as `[object Function]`, an array as `[object Array]`, and other objects as their `Object.prototype.toString` tag, such as `[object Date]` or `[object Object]`. Other thrown errors that name a received value use the same labels. They previously used `1`, `a function`, `an array`, and `an object`.
