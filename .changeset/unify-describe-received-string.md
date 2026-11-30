---
"@sgx4u/string": patch
---

Summary: Error messages name a received bigint, function, array, or object with the same labels as the other toolkit packages.

Changed: Thrown errors now write a bigint as `1n`, a function as `[object Function]`, an array as `[object Array]`, and other objects as their `Object.prototype.toString` tag, such as `[object Date]` or `[object Object]`. They previously used `1`, `a function`, `an array`, and `an object`.
