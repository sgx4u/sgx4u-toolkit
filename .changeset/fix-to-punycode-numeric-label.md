---
"@sgx4u/string": patch
---

Summary: Keep numeric domain labels as labels when converting to punycode, and map Unicode with NFKC.

Fixed: `toPunycode` encodes each label with the package punycode encoder, so a numeric label such as `"3"` stays `"3"` instead of becoming `"0.0.0.3"`.

`toPunycode` and `fromPunycode` apply NFKC and lowercase before validation, so an NFD label such as `"mu\u0308nchen"` becomes `"xn--mnchen-3ya"` and a fullwidth label such as `"ｅｘａｍｐｌｅ"` becomes `"example"`. An encoded label longer than 63 characters, or a domain longer than 253, returns `undefined`.
