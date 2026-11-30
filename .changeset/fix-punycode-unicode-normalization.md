---
"@sgx4u/string": patch
---

Summary: Map punycode domains with NFKC and reject overlong encoded names.

Fixed: `toPunycode` and `fromPunycode` apply NFKC and lowercase before validation, so an NFD label such as `"mu\u0308nchen"` becomes `"xn--mnchen-3ya"` and a fullwidth label such as `"ｅｘａｍｐｌｅ"` becomes `"example"`. An encoded label longer than 63 characters, or a domain longer than 253, returns `undefined`.
