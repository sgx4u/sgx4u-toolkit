---
"@sgx4u/string": patch
---

Summary: Keep numeric domain labels as labels when converting to punycode.

Fixed: `toPunycode` encodes each label with the package punycode encoder, so a numeric label such as `"3"` stays `"3"` instead of becoming `"0.0.0.3"`.
