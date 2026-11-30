---
"@sgx4u/string": patch
---

Summary: Decode a legacy entity name at the start of an unknown name that ends in a semicolon.

Fixed: `unescapeHTMLEntities` decodes the longest legacy name at the start of an unknown name that ends in `;`, as browsers do, so `"&notit;"` becomes `"¬it;"` and `"&ampx;"` becomes `"&x;"`. They were left unchanged.
