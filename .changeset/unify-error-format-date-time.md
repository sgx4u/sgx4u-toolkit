---
"@sgx4u/date-time": patch
---

Summary: Thrown errors name the function, the parameter, what was expected, and the received value, and an Invalid Date is described as "Invalid Date".

Changed: `clampDate` now throws `clampDate: expected "start" to be at or before "end", but received a start after the end.` Other thrown errors in the package use the same shape, including element paths such as `locale[0]`, config paths such as `config.locale` on `createDateTime`, and an Invalid Date received as `Invalid Date` rather than `a Date`.
