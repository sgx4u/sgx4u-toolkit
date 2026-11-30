---
"@sgx4u/number": patch
---

Summary: Thrown errors use one expected-received sentence that names the function, the parameter path, and the received value.

Changed: `clamp`, `formatCurrency`, `createRange`, and the other throwing exports now throw in one expected-received shape, such as `clamp: expected "lower" not to be greater than "upper", but received lower 2, upper 1.` `createNumber` config fields use paths such as `config.locale`. Shared validators take the public function name from the caller. Error classes are unchanged.
