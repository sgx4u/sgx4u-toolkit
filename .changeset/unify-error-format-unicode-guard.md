---
"@sgx4u/unicode-guard": patch
---

Summary: Thrown errors name the function, the parameter, what was expected, and the received value.

Changed: `guardText` now throws `guardText: expected "options.mode" to be "strip", "detect", or "escape", but received a function named parse.` Other thrown errors in the package use the same shape, including paths such as `options.keep.emojiSequences`.
